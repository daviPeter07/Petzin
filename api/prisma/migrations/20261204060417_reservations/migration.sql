-- CreateEnum
CREATE TYPE "reservation_status" AS ENUM ('CONFIRMED', 'CANCELLED');

-- CreateTable
CREATE TABLE "kennels" (
    "id" UUID NOT NULL,
    "number" SMALLINT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "kennels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_rates" (
    "id" UUID NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_rates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservations" (
    "id" UUID NOT NULL,
    "code" SERIAL NOT NULL,
    "owner_id" UUID NOT NULL,
    "kennel_id" UUID NOT NULL,
    "check_in" DATE NOT NULL,
    "check_out" DATE NOT NULL,
    "nights" INTEGER NOT NULL,
    "daily_rate" DECIMAL(10,2) NOT NULL,
    "total_amount" DECIMAL(10,2) NOT NULL,
    "status" "reservation_status" NOT NULL DEFAULT 'CONFIRMED',
    "cancelled_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reservations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservation_pets" (
    "reservation_id" UUID NOT NULL,
    "pet_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "slot" SMALLINT NOT NULL,
    "check_in" DATE NOT NULL,
    "check_out" DATE NOT NULL,
    "status" "reservation_status" NOT NULL,

    CONSTRAINT "reservation_pets_pkey" PRIMARY KEY ("reservation_id","pet_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kennels_number_key" ON "kennels"("number");

-- CreateIndex
CREATE INDEX "daily_rates_created_at_idx" ON "daily_rates"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "reservations_code_key" ON "reservations"("code");

-- CreateIndex
CREATE INDEX "reservations_owner_id_idx" ON "reservations"("owner_id");

-- CreateIndex
CREATE INDEX "reservations_kennel_id_check_in_check_out_idx" ON "reservations"("kennel_id", "check_in", "check_out");

-- CreateIndex
CREATE INDEX "reservations_check_in_check_out_idx" ON "reservations"("check_in", "check_out");

-- CreateIndex
CREATE UNIQUE INDEX "reservations_id_owner_id_check_in_check_out_status_key" ON "reservations"("id", "owner_id", "check_in", "check_out", "status");

-- CreateIndex
CREATE INDEX "reservation_pets_pet_id_check_in_check_out_idx" ON "reservation_pets"("pet_id", "check_in", "check_out");

-- CreateIndex
CREATE UNIQUE INDEX "reservation_pets_reservation_id_slot_key" ON "reservation_pets"("reservation_id", "slot");

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "owners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_kennel_id_fkey" FOREIGN KEY ("kennel_id") REFERENCES "kennels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_pets" ADD CONSTRAINT "reservation_pets_reservation_id_owner_id_check_in_check_ou_fkey" FOREIGN KEY ("reservation_id", "owner_id", "check_in", "check_out", "status") REFERENCES "reservations"("id", "owner_id", "check_in", "check_out", "status") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_pets" ADD CONSTRAINT "reservation_pets_pet_id_owner_id_fkey" FOREIGN KEY ("pet_id", "owner_id") REFERENCES "pets"("id", "owner_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- ---------------------------------------------------------------------------
-- Rules the database keeps even if the application lets something through.
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "kennels"
  ADD CONSTRAINT "kennels_number_range" CHECK ("number" BETWEEN 1 AND 15);

ALTER TABLE "daily_rates"
  ADD CONSTRAINT "daily_rates_amount_positive" CHECK ("amount" > 0);

ALTER TABLE "reservations"
  ADD CONSTRAINT "reservations_check_out_after_check_in" CHECK ("check_out" > "check_in"),
  ADD CONSTRAINT "reservations_nights_match_dates" CHECK ("nights" = "check_out" - "check_in"),
  ADD CONSTRAINT "reservations_nights_max" CHECK ("nights" <= 90),
  ADD CONSTRAINT "reservations_daily_rate_positive" CHECK ("daily_rate" > 0),
  ADD CONSTRAINT "reservations_total_matches" CHECK ("total_amount" = "nights" * "daily_rate"),
  ADD CONSTRAINT "reservations_cancelled_at_iff_cancelled"
    CHECK (("status" = 'CANCELLED') = ("cancelled_at" IS NOT NULL)),
  -- Overbooking: a kennel never has two confirmed stays that share a night.
  -- '[)' leaves the check-out day free for the next check-in.
  ADD CONSTRAINT "reservations_kennel_no_overlap" EXCLUDE USING gist (
    "kennel_id" WITH =,
    daterange("check_in", "check_out", '[)') WITH &&
  ) WHERE ("status" = 'CONFIRMED');

ALTER TABLE "reservation_pets"
  ADD CONSTRAINT "reservation_pets_slot_range" CHECK ("slot" IN (1, 2)),
  -- A pet is never in two confirmed stays at the same time.
  ADD CONSTRAINT "reservation_pets_pet_no_overlap" EXCLUDE USING gist (
    "pet_id" WITH =,
    daterange("check_in", "check_out", '[)') WITH &&
  ) WHERE ("status" = 'CONFIRMED');

-- Two pets share a kennel only if both are dogs.
CREATE FUNCTION "reservation_pets_only_dogs_share"() RETURNS trigger AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "reservation_pets" other
    JOIN "pets" p ON p."id" IN (other."pet_id", NEW."pet_id")
    WHERE other."reservation_id" = NEW."reservation_id"
      AND other."pet_id" <> NEW."pet_id"
      AND p."species" <> 'DOG'
  ) THEN
    RAISE EXCEPTION 'Only dogs can share a kennel'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'reservation_pets_only_dogs_share';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "reservation_pets_only_dogs_share"
  BEFORE INSERT OR UPDATE OF "pet_id" ON "reservation_pets"
  FOR EACH ROW EXECUTE FUNCTION "reservation_pets_only_dogs_share"();

-- ---------------------------------------------------------------------------
-- Initial data: the hotel's kennels and its first daily rate.
-- ---------------------------------------------------------------------------
INSERT INTO "kennels" ("id", "number", "updated_at")
SELECT gen_random_uuid(), n, CURRENT_TIMESTAMP FROM generate_series(1, 15) AS n;

INSERT INTO "daily_rates" ("id", "amount") VALUES (gen_random_uuid(), 70.00);
