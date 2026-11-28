CREATE TABLE `course_asset_grants` (
	`courseId` int NOT NULL,
	`objectKey` varchar(512) NOT NULL,
	`source` enum('upload','admin','seed') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `course_asset_grants_courseId_objectKey_pk` PRIMARY KEY(`courseId`,`objectKey`)
);
--> statement-breakpoint
ALTER TABLE `course_asset_grants` ADD CONSTRAINT `course_asset_grants_courseId_courses_id_fk` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE no action ON UPDATE no action;