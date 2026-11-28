// Test-only repository. Never instantiated by application routes or runtime code.
import type { LearningRepository, EnrollmentRow } from "./repository";
import type { CourseRow, ProjectRow, User } from "../../drizzle/schema";
import type { CourseDocument, LearningRole } from "../../shared/learning";
export function testUser(id: number, role: LearningRole = "user"): User {
  const now = new Date();
  return {
    id,
    role,
    name: `Test ${id}`,
    email: `test${id}@example.invalid`,
    openId: `test-${id}`,
    loginMethod: "manus",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}
export class MemoryRepository implements LearningRepository {
  userRows: User[] = [
    testUser(1),
    testUser(2, "teacher"),
    testUser(3, "teacher"),
    testUser(4, "admin"),
  ];
  courseRows: CourseRow[] = [];
  enrollmentRows: EnrollmentRow[] = [];
  completedRows: { userId: number; courseId: number; lessonId: string }[] = [];
  projectRows: ProjectRow[] = [];
  revisions: ProjectRow[] = [];
  profileRows = new Map<number, { onboarded: boolean; goal: string }>();
  uploadRows: unknown[] = [];
  uploadOwners = new Map<string, number>();
  assetGrants: {
    courseId: number;
    objectKey: string;
    source: "upload" | "admin" | "seed";
  }[] = [];
  private queue: Promise<unknown> = Promise.resolve();
  async transaction<T>(
    fn: (repo: LearningRepository) => Promise<T>
  ): Promise<T> {
    const result = this.queue.then(async () => {
      const snapshot = structuredClone({
        users: this.userRows,
        courses: this.courseRows,
        enrollments: this.enrollmentRows,
        completions: this.completedRows,
        projects: this.projectRows,
        revisions: this.revisions,
        profiles: this.profileRows,
        uploads: this.uploadRows,
        uploadOwners: this.uploadOwners,
        assetGrants: this.assetGrants,
      });
      try {
        return await fn(this);
      } catch (error) {
        this.userRows = snapshot.users;
        this.courseRows = snapshot.courses;
        this.enrollmentRows = snapshot.enrollments;
        this.completedRows = snapshot.completions;
        this.projectRows = snapshot.projects;
        this.revisions = snapshot.revisions;
        this.profileRows = snapshot.profiles;
        this.uploadRows = snapshot.uploads;
        this.uploadOwners = snapshot.uploadOwners;
        this.assetGrants = snapshot.assetGrants;
        throw error;
      }
    });
    this.queue = result.catch(() => undefined);
    return result;
  }
  async user(id: number) {
    return this.userRows.find(u => u.id === id);
  }
  async users() {
    return this.userRows;
  }
  async setRole(id: number, role: LearningRole) {
    this.userRows.find(u => u.id === id)!.role = role;
  }
  async profile(id: number) {
    return this.profileRows.get(id);
  }
  async updateProfile(id: number, name: string, goal: string) {
    this.userRows.find(u => u.id === id)!.name = name;
    this.profileRows.set(id, { onboarded: true, goal });
  }
  async courses() {
    return this.courseRows;
  }
  async course(id: number) {
    return this.courseRows.find(c => c.id === id);
  }
  addCourse(document: CourseDocument, ownerId: number | null = 2): CourseRow {
    const row: CourseRow = {
      id: this.courseRows.length + 1,
      slug: `test-course-${this.courseRows.length + 1}`,
      ownerId,
      status: "published",
      revision: 1,
      draftDocument: structuredClone(document),
      publishedDocument: structuredClone(document),
      publishedRevision: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.courseRows.push(row);
    return row;
  }
  async createCourse(ownerId: number, slug: string, document: CourseDocument) {
    const row = this.addCourse(document, ownerId);
    row.slug = slug;
    row.status = "draft";
    row.publishedDocument = null;
    row.publishedRevision = null;
    return row;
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
    const row = await this.course(id);
    if (!row || row.revision !== revision) return undefined;
    Object.assign(row, structuredClone(patch), { revision: revision + 1 });
    return row;
  }
  async enrollments(courseId: number) {
    return this.enrollmentRows.filter(e => e.courseId === courseId);
  }
  async enrollment(userId: number, courseId: number) {
    return this.enrollmentRows.find(
      e => e.userId === userId && e.courseId === courseId
    );
  }
  async enroll(userId: number, courseId: number) {
    if (!(await this.enrollment(userId, courseId)))
      this.enrollmentRows.push({
        id: this.enrollmentRows.length + 1,
        userId,
        courseId,
        lastLessonId: null,
      });
  }
  async resume(userId: number, courseId: number, lessonId: string) {
    (await this.enrollment(userId, courseId))!.lastLessonId = lessonId;
  }
  async completed(userId: number, courseId: number) {
    return this.completedRows
      .filter(c => c.userId === userId && c.courseId === courseId)
      .map(c => c.lessonId);
  }
  async complete(userId: number, courseId: number, lessonId: string) {
    if (!(await this.completed(userId, courseId)).includes(lessonId))
      this.completedRows.push({ userId, courseId, lessonId });
  }
  async removeCompletion(userId: number, courseId: number, lessonId: string) {
    this.completedRows = this.completedRows.filter(
      c =>
        !(
          c.userId === userId &&
          c.courseId === courseId &&
          c.lessonId === lessonId
        )
    );
  }
  async projects(courseId: number, userId?: number) {
    return this.projectRows.filter(
      p =>
        p.courseId === courseId && (userId === undefined || p.userId === userId)
    );
  }
  async project(id: number) {
    return this.projectRows.find(p => p.id === id);
  }
  async saveProject(
    userId: number,
    courseId: number,
    lessonId: string,
    response: string,
    submit: boolean
  ) {
    let row = (await this.projects(courseId, userId)).find(
      p => p.lessonId === lessonId
    );
    if (row) {
      this.revisions.push(structuredClone(row));
      Object.assign(row, {
        response,
        status: submit ? "submitted" : "draft",
        feedback: null,
        revision: row.revision + 1,
        updatedAt: new Date(),
      });
    } else {
      row = {
        id: this.projectRows.length + 1,
        userId,
        courseId,
        lessonId,
        response,
        status: submit ? "submitted" : "draft",
        feedback: null,
        revision: 1,
        updatedAt: new Date(),
      };
      this.projectRows.push(row);
    }
    return row;
  }
  async review(id: number, feedback: string) {
    const row = (await this.project(id))!;
    this.revisions.push(structuredClone(row));
    Object.assign(row, {
      status: "reviewed",
      feedback,
      revision: row.revision + 1,
      updatedAt: new Date(),
    });
    return row;
  }
  async uploadOwner(objectKey: string) {
    return this.uploadOwners.get(objectKey);
  }
  async hasAssetGrant(courseId: number, objectKey: string) {
    return this.assetGrants.some(
      g => g.courseId === courseId && g.objectKey === objectKey
    );
  }
  async knownAsset(objectKey: string) {
    return (
      this.uploadOwners.has(objectKey) ||
      this.assetGrants.some(g => g.objectKey === objectKey)
    );
  }
  async grantAsset(
    courseId: number,
    objectKey: string,
    source: "upload" | "admin" | "seed"
  ) {
    if (!(await this.hasAssetGrant(courseId, objectKey)))
      this.assetGrants.push({ courseId, objectKey, source });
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
    this.uploadRows.push({ ownerId, file });
    this.uploadOwners.set(file.objectKey, ownerId);
  }
}
