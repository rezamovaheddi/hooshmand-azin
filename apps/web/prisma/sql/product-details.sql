-- Apply once to an existing remote libSQL database before deploying the client.
ALTER TABLE Product ADD COLUMN imagePath TEXT;
ALTER TABLE Product ADD COLUMN priceBasis TEXT;
UPDATE Product SET priceBasis = 'ton' WHERE priceToman IS NOT NULL;
