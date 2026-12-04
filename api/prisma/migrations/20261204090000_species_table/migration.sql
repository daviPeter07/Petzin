-- Species becomes a register the front desk can grow (Coelho, Pássaro...).
-- Only species marked can_share_kennel (dogs) let two pets share a kennel.
CREATE TABLE "species" (
    "id" UUID NOT NULL,
    "name" VARCHAR(40) NOT NULL,
    "can_share_kennel" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "species_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "species_name_key" ON "species"("name");

ALTER TABLE "species"
  ADD CONSTRAINT "species_name_not_blank" CHECK (btrim("name") <> '');

INSERT INTO "species" ("id", "name", "can_share_kennel") VALUES
  (gen_random_uuid(), 'Cachorro', true),
  (gen_random_uuid(), 'Gato', false),
  (gen_random_uuid(), 'Outro', false);

-- Existing pets keep their species, now as a row.
ALTER TABLE "pets" ADD COLUMN "species_id" UUID;

UPDATE "pets" p
SET "species_id" = s."id"
FROM "species" s
WHERE s."name" = CASE p."species"
  WHEN 'DOG' THEN 'Cachorro'
  WHEN 'CAT' THEN 'Gato'
  ELSE 'Outro'
END;

ALTER TABLE "pets" ALTER COLUMN "species_id" SET NOT NULL;

CREATE INDEX "pets_species_id_idx" ON "pets"("species_id");

ALTER TABLE "pets"
  ADD CONSTRAINT "pets_species_id_fkey" FOREIGN KEY ("species_id")
  REFERENCES "species"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Two pets share a kennel only if both species allow it.
CREATE OR REPLACE FUNCTION "reservation_pets_only_dogs_share"() RETURNS trigger AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "reservation_pets" other
    JOIN "pets" p ON p."id" IN (other."pet_id", NEW."pet_id")
    JOIN "species" s ON s."id" = p."species_id"
    WHERE other."reservation_id" = NEW."reservation_id"
      AND other."pet_id" <> NEW."pet_id"
      AND NOT s."can_share_kennel"
  ) THEN
    RAISE EXCEPTION 'Only dogs can share a kennel'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'reservation_pets_only_dogs_share';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

ALTER TABLE "pets" DROP COLUMN "species";

DROP TYPE "pet_species";
