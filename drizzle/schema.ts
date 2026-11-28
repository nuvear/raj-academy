import {
  int,
  json,
  mediumtext,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/mysql-core";
import type { CourseDocument } from "../shared/learning";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "teacher", "admin"])
    .default("user")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const profiles = mysqlTable("learning_profiles", {
  userId: int("userId")
    .primaryKey()
    .references(() => users.id),
  onboarded: boolean("onboarded").default(false).notNull(),
  goal: text("goal").notNull(),
});
export const courses = mysqlTable("courses", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  ownerId: int("ownerId").references(() => users.id),
  status: mysqlEnum("status", ["draft", "published", "unpublished"])
    .default("draft")
    .notNull(),
  revision: int("revision").default(1).notNull(),
  draftDocument: json("draftDocument").$type<CourseDocument>().notNull(),
  publishedDocument: json("publishedDocument").$type<CourseDocument>(),
  publishedRevision: int("publishedRevision"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export const enrollments = mysqlTable(
  "enrollments",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId")
      .notNull()
      .references(() => users.id),
    courseId: int("courseId")
      .notNull()
      .references(() => courses.id),
    lastLessonId: varchar("lastLessonId", { length: 100 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  t => [uniqueIndex("enrollment_user_course").on(t.userId, t.courseId)]
);
export const completions = mysqlTable(
  "lesson_completions",
  {
    userId: int("userId")
      .notNull()
      .references(() => users.id),
    courseId: int("courseId")
      .notNull()
      .references(() => courses.id),
    lessonId: varchar("lessonId", { length: 100 }).notNull(),
    completedAt: timestamp("completedAt").defaultNow().notNull(),
  },
  t => [primaryKey({ columns: [t.userId, t.courseId, t.lessonId] })]
);
export const projects = mysqlTable(
  "project_responses",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId")
      .notNull()
      .references(() => users.id),
    courseId: int("courseId")
      .notNull()
      .references(() => courses.id),
    lessonId: varchar("lessonId", { length: 100 }).notNull(),
    response: mediumtext("response").notNull(),
    status: mysqlEnum("status", ["draft", "submitted", "reviewed"])
      .default("draft")
      .notNull(),
    feedback: mediumtext("feedback"),
    revision: int("revision").default(1).notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  t => [
    uniqueIndex("project_user_course_lesson").on(
      t.userId,
      t.courseId,
      t.lessonId
    ),
  ]
);
// Immutable audit revisions preserve submitted/reviewed content when a learner starts a new draft.
export const projectRevisions = mysqlTable(
  "project_response_revisions",
  {
    id: int("id").autoincrement().primaryKey(),
    submissionId: int("submissionId")
      .notNull()
      .references(() => projects.id),
    revision: int("revision").notNull(),
    response: mediumtext("response").notNull(),
    status: mysqlEnum("status", ["draft", "submitted", "reviewed"]).notNull(),
    feedback: mediumtext("feedback"),
    recordedAt: timestamp("recordedAt").defaultNow().notNull(),
  },
  t => [uniqueIndex("submission_revision").on(t.submissionId, t.revision)]
);
export const uploads = mysqlTable("learning_uploads", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId")
    .notNull()
    .references(() => users.id),
  objectKey: varchar("objectKey", { length: 512 }).notNull().unique(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  contentType: varchar("contentType", { length: 100 }).notNull(),
  size: int("size").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export const seedVersions = mysqlTable("learning_seed_versions", {
  version: varchar("version", { length: 100 }).primaryKey(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type CourseRow = typeof courses.$inferSelect;
export type ProjectRow = typeof projects.$inferSelect;

// Explicit course authority for storage objects. Upload ownership alone never grants
// another teacher the ability to freshly sign an object through an unrelated course.
export const courseAssetGrants = mysqlTable(
  "course_asset_grants",
  {
    courseId: int("courseId")
      .notNull()
      .references(() => courses.id),
    objectKey: varchar("objectKey", { length: 512 }).notNull(),
    source: mysqlEnum("source", ["upload", "admin", "seed"]).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  t => [primaryKey({ columns: [t.courseId, t.objectKey] })]
);
