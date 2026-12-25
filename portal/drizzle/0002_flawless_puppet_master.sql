CREATE TABLE `cohorts` (
	`id` text PRIMARY KEY NOT NULL,
	`plan` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `rounds` ADD `cohort` text;