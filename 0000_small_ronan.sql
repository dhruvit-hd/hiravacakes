CREATE TABLE `orders` (
	`number` text PRIMARY KEY NOT NULL,
	`request_key` text NOT NULL,
	`receipt_hash` text NOT NULL,
	`receipt_uploaded` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`area` text NOT NULL,
	`address` text NOT NULL,
	`delivery_date` text NOT NULL,
	`items_json` text NOT NULL,
	`subtotal` integer NOT NULL,
	`delivery` integer NOT NULL,
	`total` integer NOT NULL,
	`status` text DEFAULT 'New' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_request_key_unique` ON `orders` (`request_key`);--> statement-breakpoint
CREATE INDEX `orders_created_at` ON `orders` (`created_at`);--> statement-breakpoint
CREATE TABLE `trusted_access` (
	`slot` integer PRIMARY KEY NOT NULL,
	`email` text NOT NULL
);
