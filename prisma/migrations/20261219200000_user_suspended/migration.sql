-- A suspended user cannot log in. Nobody is suspended at the start, and no data is changed.
ALTER TABLE "user" ADD COLUMN "suspended" BOOLEAN NOT NULL DEFAULT false;
