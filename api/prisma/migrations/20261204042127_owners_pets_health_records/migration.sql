-- CreateEnum
CREATE TYPE "pet_species" AS ENUM ('DOG', 'CAT', 'OTHER');

-- CreateEnum
CREATE TYPE "health_record_type" AS ENUM ('VACCINE', 'CONSULTATION', 'MEDICATION', 'ALLERGY', 'NOTE');

-- CreateTable
CREATE TABLE "owners" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(13) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "owners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pets" (
    "id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "species" "pet_species" NOT NULL,
    "breed" VARCHAR(80),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "pets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_records" (
    "id" UUID NOT NULL,
    "pet_id" UUID NOT NULL,
    "type" "health_record_type" NOT NULL,
    "recorded_on" DATE NOT NULL,
    "description" VARCHAR(500) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "health_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "owners_name_idx" ON "owners"("name");

-- CreateIndex
CREATE INDEX "owners_phone_idx" ON "owners"("phone");

-- CreateIndex
CREATE INDEX "pets_owner_id_idx" ON "pets"("owner_id");

-- CreateIndex
CREATE INDEX "pets_name_idx" ON "pets"("name");

-- CreateIndex
CREATE UNIQUE INDEX "pets_id_owner_id_key" ON "pets"("id", "owner_id");

-- CreateIndex
CREATE INDEX "health_records_pet_id_recorded_on_idx" ON "health_records"("pet_id", "recorded_on" DESC);

-- AddForeignKey
ALTER TABLE "pets" ADD CONSTRAINT "pets_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "owners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_records" ADD CONSTRAINT "health_records_pet_id_fkey" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Rules the database keeps even if someone writes to it directly.
ALTER TABLE "owners"
  ADD CONSTRAINT "owners_name_not_blank" CHECK (btrim("name") <> ''),
  ADD CONSTRAINT "owners_phone_digits" CHECK ("phone" ~ '^[0-9]{10,13}$');

ALTER TABLE "pets"
  ADD CONSTRAINT "pets_name_not_blank" CHECK (btrim("name") <> ''),
  ADD CONSTRAINT "pets_breed_not_blank" CHECK ("breed" IS NULL OR btrim("breed") <> '');

ALTER TABLE "health_records"
  ADD CONSTRAINT "health_records_description_not_blank" CHECK (btrim("description") <> '');
