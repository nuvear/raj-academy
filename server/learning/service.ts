import { TRPCError } from "@trpc/server";
import { randomUUID } from "node:crypto";
import {
  allLessons,
  completionPercent,
  type CourseDocument,
  type LearnerProgress,
  type LearningRole,
  type ProjectResponse,
} from "../../shared/learning";
import type { CourseRow, ProjectRow } from "../../drizzle/schema";
import type { LearningRepository } from "./repository";
import {
  courseView,
  lessonById,
  minimalDocument,
  safeAssetUrl,
  validatePublish,
} from "./validation";
import { storageGetSignedUrl } from "../storage";
import { uploadAsset } from "./uploads";
import {
  documentStorageKeys,
  storageKeyFromUrl,
  validStorageKey,
} from "./assets";

function error(
  code: "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "BAD_REQUEST",
  message: string
): never {
  throw new TRPCError({ code, message });
}
function responseView(row: ProjectRow): ProjectResponse {
  return {
    id: row.id,
    courseId: row.courseId,
    lessonId: row.lessonId,
    response: row.response,
    status: row.status,
    feedback: row.feedback,
    updatedAt: row.updatedAt,
  };
}
export class LearningService {
  constructor(
    private repo: LearningRepository,
    private issueStorageUrl = storageGetSignedUrl,
    private upload = uploadAsset
  ) {}
  private async actor(
    repo: LearningRepository,
    userId: number,
    teacher = false,
    admin = false
  ) {
    const user = await repo.user(userId);
    if (!user) error("UNAUTHORIZED", "Authenticated user not found");
    if (
      admin
        ? user.role !== "admin"
        : teacher && user.role !== "admin" && user.role !== "teacher"
    )
      error(
        "FORBIDDEN",
        "This action requires an authorized teacher or administrator"
      );
    return user;
  }
  private async published(repo: LearningRepository, id: number) {
    const course = await repo.course(id, true);
    if (!course || course.status !== "published" || !course.publishedDocument)
      error("NOT_FOUND", "Published course not found");
    return course as CourseRow & { publishedDocument: CourseDocument };
  }
  private async owned(repo: LearningRepository, userId: number, id: number) {
    const user = await this.actor(repo, userId, true);
    const course = await repo.course(id, true);
    if (!course) error("NOT_FOUND", "Course not found");
    if (user.role !== "admin" && course.ownerId !== user.id)
      error("FORBIDDEN", "You do not own this course");
    return course;
  }
  private async enrolled(
    repo: LearningRepository,
    userId: number,
    courseId: number
  ) {
    const enrollment = await repo.enrollment(userId, courseId);
    if (!enrollment) error("FORBIDDEN", "Enroll in this course first");
    return enrollment;
  }
  private async progressView(
    repo: LearningRepository,
    userId: number,
    course: CourseRow & { publishedDocument: CourseDocument }
  ): Promise<LearnerProgress> {
    const enrollment = await repo.enrollment(userId, course.id);
    if (!enrollment)
      return { enrolled: false, completedLessonIds: [], lastLessonId: null };
    const ids = new Set(allLessons(course.publishedDocument).map(l => l.id));
    return {
      enrolled: true,
      completedLessonIds: (await repo.completed(userId, course.id)).filter(id =>
        ids.has(id)
      ),
      lastLessonId:
        enrollment.lastLessonId && ids.has(enrollment.lastLessonId)
          ? enrollment.lastLessonId
          : null,
    };
  }
  async catalog() {
    return (await this.repo.courses())
      .filter(c => c.status === "published" && c.publishedDocument)
      .map(c => courseView(c, true));
  }
  async course(slug: string) {
    const row = (await this.repo.courses()).find(
      c => c.slug === slug && c.status === "published" && c.publishedDocument
    );
    if (!row) error("NOT_FOUND", "Published course not found");
    return courseView(row, true);
  }
  async progress(userId: number, courseId: number) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId);
      return this.progressView(
        repo,
        userId,
        await this.published(repo, courseId)
      );
    });
  }
  async enroll(userId: number, courseId: number) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId);
      const course = await this.published(repo, courseId);
      await repo.enroll(userId, courseId);
      return this.progressView(repo, userId, course);
    });
  }
  async resume(userId: number, courseId: number, lessonId: string) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId);
      const course = await this.published(repo, courseId);
      await this.enrolled(repo, userId, courseId);
      lessonById(course.publishedDocument, lessonId);
      await repo.resume(userId, courseId, lessonId);
      return this.progressView(repo, userId, course);
    });
  }
  async complete(
    userId: number,
    courseId: number,
    lessonId: string,
    mediaPercent?: number
  ) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId);
      const course = await this.published(repo, courseId);
      await this.enrolled(repo, userId, courseId);
      const lesson = lessonById(course.publishedDocument, lessonId);
      if (lesson.completionRule === "media") {
        if (
          mediaPercent === undefined ||
          !Number.isFinite(mediaPercent) ||
          mediaPercent < 90 ||
          mediaPercent > 100
        )
          error(
            "BAD_REQUEST",
            "Play at least 90% of this lesson before completing it"
          );
      }
      if (lesson.completionRule === "submission") {
        const project = (await repo.projects(courseId, userId)).find(
          p => p.lessonId === lessonId
        );
        if (!project || project.status === "draft" || !project.response.trim())
          error(
            "BAD_REQUEST",
            "Submit your response before completing this lesson"
          );
      }
      await repo.complete(userId, courseId, lessonId);
      await repo.resume(userId, courseId, lessonId);
      return this.progressView(repo, userId, course);
    });
  }
  async projects(userId: number, courseId: number) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId);
      const course = await this.published(repo, courseId);
      await this.enrolled(repo, userId, courseId);
      const ids = new Set(
        allLessons(course.publishedDocument)
          .filter(l => l.kind === "prompt" || l.kind === "project")
          .map(l => l.id)
      );
      return (await repo.projects(courseId, userId))
        .filter(p => ids.has(p.lessonId))
        .map(responseView);
    });
  }
  async saveProject(
    userId: number,
    input: {
      courseId: number;
      lessonId: string;
      response: string;
      submit: boolean;
    }
  ) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId);
      const course = await this.published(repo, input.courseId);
      await this.enrolled(repo, userId, input.courseId);
      const lesson = lessonById(course.publishedDocument, input.lessonId);
      if (lesson.kind !== "project" && lesson.kind !== "prompt")
        error("BAD_REQUEST", "Responses belong to project or prompt lessons");
      if (input.submit && !input.response.trim())
        error("BAD_REQUEST", "A submitted response cannot be empty");
      const result = await repo.saveProject(
        userId,
        input.courseId,
        input.lessonId,
        input.response,
        input.submit
      );
      // Editing a reviewed response creates an archived revision and clears feedback. A new
      // draft must no longer satisfy a submission completion or unlock its gated resources.
      if (!input.submit && lesson.completionRule === "submission")
        await repo.removeCompletion(userId, input.courseId, input.lessonId);
      if (input.submit && lesson.completionRule === "submission") {
        await repo.complete(userId, input.courseId, input.lessonId);
        await repo.resume(userId, input.courseId, input.lessonId);
      }
      return responseView(result);
    });
  }
  async download(userId: number, courseId: number, resourceId: string) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId);
      const course = await this.published(repo, courseId);
      await this.enrolled(repo, userId, courseId);
      const resource = course.publishedDocument.resources.find(
        r => r.id === resourceId
      );
      if (!resource) error("NOT_FOUND", "Published resource not found");
      if (
        resource.requiredLessonId &&
        !(await repo.completed(userId, courseId)).includes(
          resource.requiredLessonId
        )
      )
        error(
          "FORBIDDEN",
          "Complete the required lesson to unlock this resource"
        );
      if (
        (!resource.url && !resource.objectKey) ||
        (resource.url && !safeAssetUrl(resource.url))
      )
        error("BAD_REQUEST", "Resource has no valid download address");
      const key = resource.objectKey ?? storageKeyFromUrl(resource.url);
      if (
        key &&
        (!validStorageKey(key) || !(await repo.hasAssetGrant(courseId, key)))
      )
        error(
          "FORBIDDEN",
          "This course is not authorized to issue that storage asset"
        );
      // Keep the published/enrollment/grant lock through issuance. No arbitrary URL
      // is fetched; only explicitly granted durable keys can be freshly signed.
      return {
        url: key ? await this.issueStorageUrl(key) : resource.url!,
        fileName: resource.fileName || `${resource.title}.pdf`,
      };
    });
  }
  async profile(userId: number) {
    await this.actor(this.repo, userId);
    return (await this.repo.profile(userId)) ?? { onboarded: false, goal: "" };
  }
  async updateProfile(userId: number, name: string, goal: string) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId);
      await repo.updateProfile(userId, name, goal);
      return { onboarded: true, goal };
    });
  }
  async teacherList(userId: number) {
    const user = await this.actor(this.repo, userId, true);
    return (await this.repo.courses())
      .filter(c => user.role === "admin" || c.ownerId === user.id)
      .map(c => courseView(c));
  }
  async teacherGet(userId: number, id: number) {
    return this.repo.transaction(async repo =>
      courseView(await this.owned(repo, userId, id))
    );
  }
  async teacherCreate(userId: number, title: string) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId, true);
      const slug = `${
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 100) || "course"
      }-${randomUUID().slice(0, 8)}`;
      return courseView(
        await repo.createCourse(userId, slug, minimalDocument(title))
      );
    });
  }
  private async authorizeAttachments(
    repo: LearningRepository,
    userId: number,
    courseId: number,
    document: CourseDocument
  ) {
    const actor = await this.actor(repo, userId, true);
    for (const key of documentStorageKeys(document)) {
      if (await repo.hasAssetGrant(courseId, key)) continue;
      const uploader = await repo.uploadOwner(key);
      if (uploader === userId) await repo.grantAsset(courseId, key, "upload");
      else if (actor.role === "admin" && (await repo.knownAsset(key)))
        await repo.grantAsset(courseId, key, "admin");
      else
        error(
          "FORBIDDEN",
          "You do not own or have a course grant for this storage asset"
        );
    }
  }
  async teacherSave(
    userId: number,
    id: number,
    revision: number,
    document: CourseDocument
  ) {
    return this.repo.transaction(async repo => {
      await this.owned(repo, userId, id);
      await this.authorizeAttachments(repo, userId, id, document);
      const row = await repo.changeCourse(id, revision, {
        draftDocument: document,
      });
      if (!row) error("CONFLICT", "This course changed. Reload before saving");
      return courseView(row);
    });
  }
  async teacherPublish(userId: number, id: number, revision: number) {
    return this.repo.transaction(async repo => {
      const course = await this.owned(repo, userId, id);
      if (course.revision !== revision)
        error("CONFLICT", "This course changed. Reload before publishing");
      validatePublish(course.draftDocument);
      await this.authorizeAttachments(repo, userId, id, course.draftDocument);
      const row = await repo.changeCourse(id, revision, {
        status: "published",
        publishedDocument: structuredClone(course.draftDocument),
        publishedRevision: revision + 1,
      });
      if (!row)
        error("CONFLICT", "This course changed. Reload before publishing");
      return courseView(row);
    });
  }
  async teacherUnpublish(userId: number, id: number, revision: number) {
    return this.repo.transaction(async repo => {
      await this.owned(repo, userId, id);
      const row = await repo.changeCourse(id, revision, {
        status: "unpublished",
      });
      if (!row)
        error("CONFLICT", "This course changed. Reload before unpublishing");
      return courseView(row);
    });
  }
  async report(userId: number, id: number) {
    return this.repo.transaction(async repo => {
      const course = await this.owned(repo, userId, id);
      const document = course.publishedDocument;
      const lessons = document ? allLessons(document) : [];
      const ids = new Set(lessons.map(l => l.id));
      const enrollments = await repo.enrollments(id);
      const learners = await Promise.all(
        enrollments.map(async enrollment => {
          const user = await repo.user(enrollment.userId);
          const completed = (
            await repo.completed(enrollment.userId, id)
          ).filter(l => ids.has(l));
          return {
            userId: enrollment.userId,
            name: user?.name ?? null,
            email: user?.email ?? null,
            completedCount: completed.length,
            totalLessons: lessons.length,
            percent: document ? completionPercent(document, completed) : 0,
            lastLessonId:
              enrollment.lastLessonId && ids.has(enrollment.lastLessonId)
                ? enrollment.lastLessonId
                : null,
          };
        })
      );
      return { learners, totalEnrollments: enrollments.length };
    });
  }
  async submissions(userId: number, id: number) {
    return this.repo.transaction(async repo => {
      const course = await this.owned(repo, userId, id);
      const lessons = allLessons(
        course.publishedDocument ?? course.draftDocument
      );
      const rows = (await repo.projects(id)).filter(p => p.status !== "draft");
      return Promise.all(
        rows.map(async p => ({
          ...responseView(p),
          userName: (await repo.user(p.userId))?.name ?? null,
          lessonTitle:
            lessons.find(l => l.id === p.lessonId)?.title ?? "Removed lesson",
        }))
      );
    });
  }
  async review(userId: number, submissionId: number, feedback: string) {
    return this.repo.transaction(async repo => {
      await this.actor(repo, userId, true);
      const initial = await repo.project(submissionId);
      if (!initial) error("NOT_FOUND", "Submission not found");
      await this.owned(repo, userId, initial.courseId);
      const submission = await repo.project(submissionId, true);
      if (!submission || submission.status === "draft")
        error("BAD_REQUEST", "Only submitted responses can be reviewed");
      return responseView(await repo.review(submissionId, feedback));
    });
  }
  async teacherUpload(
    userId: number,
    input: { fileName: string; contentType: string; base64: string }
  ) {
    await this.actor(this.repo, userId, true);
    const file = await this.upload(userId, input);
    await this.repo.transaction(async repo => {
      await this.actor(repo, userId, true);
      await repo.recordUpload(userId, {
        objectKey: file.objectKey,
        fileName: file.fileName,
        contentType: file.contentType,
        size: file.size,
      });
    });
    return {
      url: file.url,
      objectKey: file.objectKey,
      fileName: file.fileName,
    };
  }
  async adminUsers(userId: number) {
    await this.actor(this.repo, userId, false, true);
    return (await this.repo.users()).map(({ id, name, email, role }) => ({
      id,
      name,
      email,
      role,
    }));
  }
  async setRole(actorId: number, userId: number, role: LearningRole) {
    return this.repo.transaction(async repo => {
      const allUsers = await repo.users(true);
      const actor = allUsers.find(u => u.id === actorId);
      if (!actor || actor.role !== "admin")
        error("FORBIDDEN", "Administrator access required");
      const target = allUsers.find(u => u.id === userId);
      if (!target) error("NOT_FOUND", "User not found");
      if (actorId === userId && role !== "admin")
        error("BAD_REQUEST", "You cannot demote yourself");
      if (
        target.role === "admin" &&
        role !== "admin" &&
        allUsers.filter(u => u.role === "admin").length <= 1
      )
        error("BAD_REQUEST", "The last administrator cannot be removed");
      await repo.setRole(userId, role);
      return { id: target.id, name: target.name, email: target.email, role };
    });
  }
}
