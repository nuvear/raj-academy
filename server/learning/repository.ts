import { and, eq, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  users,
  profiles,
  courses,
  enrollments,
  completions,
  projects,
  projectRevisions,
  uploads,
  courseAssetGrants,
  type CourseRow,
  type ProjectRow,
  type User,
} from "../../drizzle/schema";
import type { CourseDocument, LearningRole } from "../../shared/learning";

export interface EnrollmentRow {
  id: number;
  userId: number;
  courseId: number;
  lastLessonId: string | null;
}
export interface LearningRepository {
  transaction<T>(fn: (repo: LearningRepository) => Promise<T>): Promise<T>;
  user(id: number): Promise<User | undefined>;
  users(lock?: boolean): Promise<User[]>;
  setRole(id: number, role: LearningRole): Promise<void>;
  profile(
    id: number
  ): Promise<{ onboarded: boolean; goal: string } | undefined>;
  updateProfile(id: number, name: string, goal: string): Promise<void>;
  courses(): Promise<CourseRow[]>;
  course(id: number, lock?: boolean): Promise<CourseRow | undefined>;
  createCourse(
    ownerId: number,
    slug: string,
    document: CourseDocument
  ): Promise<CourseRow>;
  changeCourse(
    id: number,
    revision: number,
    patch: Partial<
      Pick<
        CourseRow,
        "status" | "draftDocument" | "publishedDocument" | "publishedRevision"
      >
    >
  ): Promise<CourseRow | undefined>;
  enrollments(courseId: number): Promise<EnrollmentRow[]>;
  enrollment(
    userId: number,
    courseId: number
  ): Promise<EnrollmentRow | undefined>;
  enroll(userId: number, courseId: number): Promise<void>;
  resume(userId: number, courseId: number, lessonId: string): Promise<void>;
  completed(userId: number, courseId: number): Promise<string[]>;
  complete(userId: number, courseId: number, lessonId: string): Promise<void>;
  removeCompletion(
    userId: number,
    courseId: number,
    lessonId: string
  ): Promise<void>;
  projects(courseId: number, userId?: number): Promise<ProjectRow[]>;
  project(id: number, lock?: boolean): Promise<ProjectRow | undefined>;
  saveProject(
    userId: number,
    courseId: number,
    lessonId: string,
    response: string,
    submit: boolean
  ): Promise<ProjectRow>;
  review(id: number, feedback: string): Promise<ProjectRow>;
  uploadOwner(objectKey: string): Promise<number | undefined>;
  hasAssetGrant(courseId: number, objectKey: string): Promise<boolean>;
  knownAsset(objectKey: string): Promise<boolean>;
  grantAsset(
    courseId: number,
    objectKey: string,
    source: "upload" | "admin" | "seed"
  ): Promise<void>;
  recordUpload(
    ownerId: number,
    file: {
      objectKey: string;
      fileName: string;
      contentType: string;
      size: number;
    }
  ): Promise<void>;
}
// The constructor accepts both Drizzle's connection and transaction handle. All writes are
// invoked from service transactions; row locks serialize publish/progress/review operations.
export class SqlLearningRepository implements LearningRepository {
  constructor(private db: any) {}
  async transaction<T>(
    fn: (repo: LearningRepository) => Promise<T>
  ): Promise<T> {
    return this.db.transaction((tx: any) => fn(new SqlLearningRepository(tx)));
  }
  async user(id: number) {
    return (
      await this.db.select().from(users).where(eq(users.id, id)).limit(1)
    )[0] as User | undefined;
  }
  async users(lock = false): Promise<User[]> {
    const q = this.db.select().from(users).orderBy(users.id);
    return lock ? q.for("update") : q;
  }
  async setRole(id: number, role: LearningRole) {
    await this.db.update(users).set({ role }).where(eq(users.id, id));
  }
  async profile(id: number) {
    return (
      await this.db
        .select({ onboarded: profiles.onboarded, goal: profiles.goal })
        .from(profiles)
        .where(eq(profiles.userId, id))
        .limit(1)
    )[0];
  }
  async updateProfile(id: number, name: string, goal: string) {
    await this.db.update(users).set({ name }).where(eq(users.id, id));
    await this.db
      .insert(profiles)
      .values({ userId: id, goal, onboarded: true })
      .onDuplicateKeyUpdate({ set: { goal, onboarded: true } });
  }
  async courses(): Promise<CourseRow[]> {
    return this.db.select().from(courses).orderBy(courses.id);
  }
  async course(id: number, lock = false): Promise<CourseRow | undefined> {
    const q = this.db.select().from(courses).where(eq(courses.id, id)).limit(1);
    return (await (lock ? q.for("update") : q))[0];
  }
  async createCourse(ownerId: number, slug: string, document: CourseDocument) {
    const ids = await this.db
      .insert(courses)
      .values({ ownerId, slug, draftDocument: document })
      .$returningId();
    return (await this.course(ids[0].id))!;
  }
  async changeCourse(
    id: number,
    revision: number,
    patch: Partial<
      Pick<
        CourseRow,
        "status" | "draftDocument" | "publishedDocument" | "publishedRevision"
      >
    >
  ) {
    const result = await this.db
      .update(courses)
      .set({ ...patch, revision: sql`${courses.revision} + 1` })
      .where(and(eq(courses.id, id), eq(courses.revision, revision)));
    return result[0].affectedRows === 1 ? this.course(id) : undefined;
  }
  async enrollments(courseId: number): Promise<EnrollmentRow[]> {
    return this.db
      .select()
      .from(enrollments)
      .where(eq(enrollments.courseId, courseId));
  }
  async enrollment(
    userId: number,
    courseId: number
  ): Promise<EnrollmentRow | undefined> {
    return (
      await this.db
        .select()
        .from(enrollments)
        .where(
          and(
            eq(enrollments.userId, userId),
            eq(enrollments.courseId, courseId)
          )
        )
        .limit(1)
    )[0];
  }
  async enroll(userId: number, courseId: number) {
    await this.db
      .insert(enrollments)
      .values({ userId, courseId })
      .onDuplicateKeyUpdate({ set: { userId } });
  }
  async resume(userId: number, courseId: number, lessonId: string) {
    await this.db
      .update(enrollments)
      .set({ lastLessonId: lessonId })
      .where(
        and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId))
      );
  }
  async completed(userId: number, courseId: number): Promise<string[]> {
    const rows = await this.db
      .select({ lessonId: completions.lessonId })
      .from(completions)
      .where(
        and(eq(completions.userId, userId), eq(completions.courseId, courseId))
      );
    return rows.map((r: { lessonId: string }) => r.lessonId);
  }
  async complete(userId: number, courseId: number, lessonId: string) {
    await this.db
      .insert(completions)
      .values({ userId, courseId, lessonId })
      .onDuplicateKeyUpdate({ set: { lessonId } });
  }
  async removeCompletion(userId: number, courseId: number, lessonId: string) {
    await this.db
      .delete(completions)
      .where(
        and(
          eq(completions.userId, userId),
          eq(completions.courseId, courseId),
          eq(completions.lessonId, lessonId)
        )
      );
  }
  async projects(courseId: number, userId?: number): Promise<ProjectRow[]> {
    return this.db
      .select()
      .from(projects)
      .where(
        userId === undefined
          ? eq(projects.courseId, courseId)
          : and(eq(projects.courseId, courseId), eq(projects.userId, userId))
      )
      .for("update");
  }
  async project(id: number, lock = false): Promise<ProjectRow | undefined> {
    const query = this.db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);
    return (await (lock ? query.for("update") : query))[0];
  }
  private async archive(row: ProjectRow) {
    await this.db.insert(projectRevisions).values({
      submissionId: row.id,
      revision: row.revision,
      response: row.response,
      status: row.status,
      feedback: row.feedback,
    });
  }
  async saveProject(
    userId: number,
    courseId: number,
    lessonId: string,
    response: string,
    submit: boolean
  ): Promise<ProjectRow> {
    const current = (await this.projects(courseId, userId)).find(
      p => p.lessonId === lessonId
    );
    if (current) {
      await this.archive(current);
      await this.db
        .update(projects)
        .set({
          response,
          status: submit ? "submitted" : "draft",
          feedback: null,
          revision: current.revision + 1,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(projects.id, current.id),
            eq(projects.revision, current.revision)
          )
        );
      return (await this.project(current.id))!;
    }
    const ids = await this.db
      .insert(projects)
      .values({
        userId,
        courseId,
        lessonId,
        response,
        status: submit ? "submitted" : "draft",
      })
      .$returningId();
    return (await this.project(ids[0].id))!;
  }
  async review(id: number, feedback: string): Promise<ProjectRow> {
    const row = (await this.project(id, true))!;
    await this.archive(row);
    await this.db
      .update(projects)
      .set({
        feedback,
        status: "reviewed",
        revision: row.revision + 1,
        updatedAt: new Date(),
      })
      .where(and(eq(projects.id, id), eq(projects.revision, row.revision)));
    return (await this.project(id))!;
  }
  async uploadOwner(objectKey: string): Promise<number | undefined> {
    const [row] = await this.db
      .select({ ownerId: uploads.ownerId })
      .from(uploads)
      .where(eq(uploads.objectKey, objectKey))
      .limit(1);
    return row?.ownerId;
  }
  async hasAssetGrant(courseId: number, objectKey: string): Promise<boolean> {
    const rows = await this.db
      .select({ courseId: courseAssetGrants.courseId })
      .from(courseAssetGrants)
      .where(
        and(
          eq(courseAssetGrants.courseId, courseId),
          eq(courseAssetGrants.objectKey, objectKey)
        )
      )
      .limit(1);
    return rows.length > 0;
  }
  async knownAsset(objectKey: string): Promise<boolean> {
    if ((await this.uploadOwner(objectKey)) !== undefined) return true;
    return (
      (
        await this.db
          .select({ courseId: courseAssetGrants.courseId })
          .from(courseAssetGrants)
          .where(eq(courseAssetGrants.objectKey, objectKey))
          .limit(1)
      ).length > 0
    );
  }
  async grantAsset(
    courseId: number,
    objectKey: string,
    source: "upload" | "admin" | "seed"
  ) {
    await this.db
      .insert(courseAssetGrants)
      .values({ courseId, objectKey, source })
      .onDuplicateKeyUpdate({ set: { objectKey } });
  }
  async recordUpload(
    ownerId: number,
    file: {
      objectKey: string;
      fileName: string;
      contentType: string;
      size: number;
    }
  ) {
    await this.db.insert(uploads).values({ ownerId, ...file });
  }
}
export async function learningRepository(): Promise<LearningRepository> {
  const db = await getDb();
  if (!db)
    throw new TRPCError({
      code: "SERVICE_UNAVAILABLE",
      message: "Learning database is unavailable",
    });
  return new SqlLearningRepository(db);
}
