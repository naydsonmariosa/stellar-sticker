DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'stickers_mint_status_enum') THEN
    CREATE TYPE stickers_mint_status_enum AS ENUM ('NOT_MINTED', 'MINTING', 'MINTED');
  END IF;
END $$;

ALTER TABLE stickers
  ADD COLUMN IF NOT EXISTS "mintStatus" stickers_mint_status_enum NOT NULL DEFAULT 'NOT_MINTED';

ALTER TABLE stickers
  ADD COLUMN IF NOT EXISTS "isMinted" boolean NOT NULL DEFAULT false;

ALTER TABLE stickers
  ADD COLUMN IF NOT EXISTS "isInAlbum" boolean NOT NULL DEFAULT false;

UPDATE stickers
SET "isMinted" = ("tokenId" IS NOT NULL)
WHERE "isMinted" <> ("tokenId" IS NOT NULL);

UPDATE stickers
SET "isInAlbum" = true
WHERE id IN (SELECT "stickerId" FROM album_stickers)
  AND "isInAlbum" = false;

UPDATE stickers
SET "mintStatus" = CASE
  WHEN "tokenId" IS NULL THEN 'NOT_MINTED'::stickers_mint_status_enum
  ELSE 'MINTED'::stickers_mint_status_enum
END
WHERE "mintStatus" <> CASE
  WHEN "tokenId" IS NULL THEN 'NOT_MINTED'::stickers_mint_status_enum
  ELSE 'MINTED'::stickers_mint_status_enum
END;

CREATE INDEX IF NOT EXISTS idx_stickers_mint_status ON stickers ("mintStatus");
CREATE INDEX IF NOT EXISTS idx_stickers_is_in_album ON stickers ("isInAlbum");
