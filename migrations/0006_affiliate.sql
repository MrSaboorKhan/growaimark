CREATE TABLE `affiliate_clicks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`product_id` integer NOT NULL,
	`post_id` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `affiliate_products`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`post_id`) REFERENCES `blog_posts`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `affiliate_clicks_product_idx` ON `affiliate_clicks` (`product_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `affiliate_products` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`brand` text,
	`logo_url` text,
	`category` text NOT NULL,
	`short_description` text DEFAULT '' NOT NULL,
	`detailed_description` text,
	`features` text,
	`pros` text,
	`cons` text,
	`suitable_for` text,
	`pricing_text` text,
	`pricing_verified_on` text,
	`website_url` text,
	`affiliate_url` text,
	`network_name` text,
	`commission_note` text,
	`disclosure` text,
	`status` text DEFAULT 'inactive' NOT NULL,
	`show_on_blog` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	CONSTRAINT "affiliate_status_check" CHECK("affiliate_products"."status" in ('active','inactive')),
	CONSTRAINT "affiliate_category_check" CHECK("affiliate_products"."category" in ('SEO Software','Email Marketing','AI Marketing Tools','Website Hosting','Analytics Tools','Landing Page Builders','Marketing Automation','Social Media Tools'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `affiliate_products_slug_unique` ON `affiliate_products` (`slug`);--> statement-breakpoint
CREATE INDEX `affiliate_status_idx` ON `affiliate_products` (`status`,`sort_order`);--> statement-breakpoint
ALTER TABLE `blog_posts` ADD `affiliate_disclosure` text;