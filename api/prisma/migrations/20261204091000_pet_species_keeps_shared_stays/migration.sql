-- A pet that shares a kennel in a stay that hasn't ended can't change to a species that doesn't share.
-- "Today" is the database's date: the app checks with the hotel's time zone, so around midnight this
-- one is the more permissive of the two.
CREATE FUNCTION "pets_species_keeps_shared_stays"() RETURNS trigger AS $$
BEGIN
  IF NEW."species_id" IS DISTINCT FROM OLD."species_id"
    AND EXISTS (
      SELECT 1 FROM "species" s WHERE s."id" = NEW."species_id" AND NOT s."can_share_kennel"
    )
    AND EXISTS (
      SELECT 1
      FROM "reservation_pets" mine
      JOIN "reservation_pets" other
        ON other."reservation_id" = mine."reservation_id" AND other."pet_id" <> mine."pet_id"
      WHERE mine."pet_id" = NEW."id"
        AND mine."status" = 'CONFIRMED'
        AND mine."check_out" > CURRENT_DATE
    )
  THEN
    RAISE EXCEPTION 'A pet sharing a kennel in an ongoing or upcoming stay must stay a species that can share'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'pets_species_keeps_shared_stays';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "pets_species_keeps_shared_stays"
  BEFORE UPDATE OF "species_id" ON "pets"
  FOR EACH ROW EXECUTE FUNCTION "pets_species_keeps_shared_stays"();
