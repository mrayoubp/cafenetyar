CREATE TABLE customers (id TEXT PRIMARY KEY, cafe_id TEXT NOT NULL, phone TEXT NOT NULL, work TEXT NOT NULL, national_id TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX customers_by_cafe ON customers(cafe_id,updated_at DESC);
