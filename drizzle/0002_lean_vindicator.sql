ALTER TABLE `project_response_revisions` MODIFY COLUMN `response` mediumtext NOT NULL;--> statement-breakpoint
ALTER TABLE `project_response_revisions` MODIFY COLUMN `feedback` mediumtext;--> statement-breakpoint
ALTER TABLE `project_responses` MODIFY COLUMN `response` mediumtext NOT NULL;--> statement-breakpoint
ALTER TABLE `project_responses` MODIFY COLUMN `feedback` mediumtext;