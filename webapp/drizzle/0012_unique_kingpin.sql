CREATE TABLE `grocery_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`description` varchar(255) NOT NULL,
	`done` boolean NOT NULL DEFAULT true,
	`order` int NOT NULL,
	CONSTRAINT `grocery_items_id` PRIMARY KEY(`id`),
	CONSTRAINT `grocery_items_description_unique` UNIQUE(`description`)
);
--> statement-breakpoint
ALTER TABLE `item` MODIFY COLUMN `barcode_controlled` boolean NOT NULL DEFAULT true;