CREATE TABLE `lesson_completions` (
	`userId` int NOT NULL,
	`courseId` int NOT NULL,
	`lessonId` varchar(100) NOT NULL,
	`completedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lesson_completions_userId_courseId_lessonId_pk` PRIMARY KEY(`userId`,`courseId`,`lessonId`)
);
--> statement-breakpoint
CREATE TABLE `courses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(180) NOT NULL,
	`ownerId` int,
	`status` enum('draft','published','unpublished') NOT NULL DEFAULT 'draft',
	`revision` int NOT NULL DEFAULT 1,
	`draftDocument` json NOT NULL,
	`publishedDocument` json,
	`publishedRevision` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `courses_id` PRIMARY KEY(`id`),
	CONSTRAINT `courses_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `enrollments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`courseId` int NOT NULL,
	`lastLessonId` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `enrollments_id` PRIMARY KEY(`id`),
	CONSTRAINT `enrollment_user_course` UNIQUE(`userId`,`courseId`)
);
--> statement-breakpoint
CREATE TABLE `learning_profiles` (
	`userId` int NOT NULL,
	`onboarded` boolean NOT NULL DEFAULT false,
	`goal` text NOT NULL,
	CONSTRAINT `learning_profiles_userId` PRIMARY KEY(`userId`)
);
--> statement-breakpoint
CREATE TABLE `project_response_revisions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`submissionId` int NOT NULL,
	`revision` int NOT NULL,
	`response` text NOT NULL,
	`status` enum('draft','submitted','reviewed') NOT NULL,
	`feedback` text,
	`recordedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `project_response_revisions_id` PRIMARY KEY(`id`),
	CONSTRAINT `submission_revision` UNIQUE(`submissionId`,`revision`)
);
--> statement-breakpoint
CREATE TABLE `project_responses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`courseId` int NOT NULL,
	`lessonId` varchar(100) NOT NULL,
	`response` text NOT NULL,
	`status` enum('draft','submitted','reviewed') NOT NULL DEFAULT 'draft',
	`feedback` text,
	`revision` int NOT NULL DEFAULT 1,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `project_responses_id` PRIMARY KEY(`id`),
	CONSTRAINT `project_user_course_lesson` UNIQUE(`userId`,`courseId`,`lessonId`)
);
--> statement-breakpoint
CREATE TABLE `learning_seed_versions` (
	`version` varchar(100) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `learning_seed_versions_version` PRIMARY KEY(`version`)
);
--> statement-breakpoint
CREATE TABLE `learning_uploads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`objectKey` varchar(512) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`contentType` varchar(100) NOT NULL,
	`size` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `learning_uploads_id` PRIMARY KEY(`id`),
	CONSTRAINT `learning_uploads_objectKey_unique` UNIQUE(`objectKey`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','teacher','admin') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `lesson_completions` ADD CONSTRAINT `lesson_completions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lesson_completions` ADD CONSTRAINT `lesson_completions_courseId_courses_id_fk` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `courses` ADD CONSTRAINT `courses_ownerId_users_id_fk` FOREIGN KEY (`ownerId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `enrollments` ADD CONSTRAINT `enrollments_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `enrollments` ADD CONSTRAINT `enrollments_courseId_courses_id_fk` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `learning_profiles` ADD CONSTRAINT `learning_profiles_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `project_response_revisions` ADD CONSTRAINT `project_response_revisions_submissionId_project_responses_id_fk` FOREIGN KEY (`submissionId`) REFERENCES `project_responses`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `project_responses` ADD CONSTRAINT `project_responses_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `project_responses` ADD CONSTRAINT `project_responses_courseId_courses_id_fk` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `learning_uploads` ADD CONSTRAINT `learning_uploads_ownerId_users_id_fk` FOREIGN KEY (`ownerId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;