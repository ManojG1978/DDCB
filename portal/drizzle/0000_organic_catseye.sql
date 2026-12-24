CREATE TABLE `assignments` (
	`id` text PRIMARY KEY NOT NULL,
	`study` text NOT NULL,
	`participant` text NOT NULL,
	`code` text NOT NULL,
	`role` text NOT NULL,
	`terms` text NOT NULL,
	`task` text NOT NULL,
	`draft` text,
	`status` text NOT NULL,
	`version` integer NOT NULL,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `assignments_study_participant_unique` ON `assignments` (`study`,`participant`);--> statement-breakpoint
CREATE UNIQUE INDEX `assignments_study_code_unique` ON `assignments` (`study`,`code`);