import { beforeEach, describe, expect, it, vi } from "vitest";
import { LearningService } from "./service";
import { MemoryRepository, testUser } from "./testing";
import { buildDemoDocument } from "./demo";
import type { CourseDocument } from "../../shared/learning";
let repo: MemoryRepository;
let service: LearningService;
let document: CourseDocument;
let issue: ReturnType<typeof vi.fn>;
beforeEach(() => {
  repo = new MemoryRepository();
  document = buildDemoDocument();
  document.resources = [
    {
      id: "ungated",
      title: "Guide",
      description: "Original",
      url: "https://files.example.invalid/guide.md",
      fileName: "guide.md",
    },
    {
      id: "gated",
      title: "Toolkit",
      description: "Original",
      objectKey: "learning/toolkit.md",
      url: "/manus-storage/learning/toolkit.md",
      fileName: "toolkit.md",
      requiredLessonId: "m1-project",
    },
  ];
  repo.addCourse(document);
  repo.assetGrants.push({
    courseId: 1,
    objectKey: "learning/toolkit.md",
    source: "seed",
  });
  issue = vi
    .fn()
    .mockResolvedValue("https://signed.example.invalid/toolkit.md");
  service = new LearningService(repo, issue);
});
describe("authorization", () => {
  it("rejects absent users and learner teacher access", async () => {
    await expect(service.enroll(99, 1)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(service.teacherList(1)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(service.teacherCreate(1, "Forbidden")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(service.adminUsers(2)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
  it("lists only owned courses for teachers; admins see null-owner courses too", async () => {
    repo.addCourse(document, 3);
    repo.addCourse(document, null);
    expect((await service.teacherList(2)).map(c => c.id)).toEqual([1]);
    expect((await service.teacherList(4)).map(c => c.id)).toEqual([1, 2, 3]);
    await expect(service.teacherGet(3, 1)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect((await service.teacherGet(4, 3)).id).toBe(3);
  });
  it("denies every cross-owner content operation", async () => {
    for (const action of [
      () => service.teacherSave(3, 1, 1, document),
      () => service.teacherPublish(3, 1, 1),
      () => service.teacherUnpublish(3, 1, 1),
      () => service.report(3, 1),
      () => service.submissions(3, 1),
    ])
      await expect(action()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(repo.courseRows[0].revision).toBe(1);
  });
  it("checks stored current roles rather than a stale context role", async () => {
    repo.userRows.find(u => u.id === 2)!.role = "user";
    await expect(service.teacherPublish(2, 1, 1)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
  it("requires enrollment for private response reads, saves, resume and completion", async () => {
    for (const action of [
      () => service.projects(1, 1),
      () =>
        service.saveProject(1, {
          courseId: 1,
          lessonId: "m1-project",
          response: "Text",
          submit: false,
        }),
      () => service.resume(1, 1, "m1-reading-1"),
      () => service.complete(1, 1, "m1-reading-1"),
    ])
      await expect(action()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(await service.progress(1, 1)).toEqual({
      enrolled: false,
      completedLessonIds: [],
      lastLessonId: null,
    });
  });
  it("blocks role changes by non-admins and self-demotion", async () => {
    await expect(service.setRole(2, 1, "teacher")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(service.setRole(4, 4, "user")).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    await service.setRole(4, 1, "teacher");
    expect(repo.userRows[0].role).toBe("teacher");
  });
  it("serializes simultaneous role changes and preserves an admin", async () => {
    repo.userRows.push(testUser(5, "admin"));
    const results = await Promise.allSettled([
      service.setRole(4, 5, "user"),
      service.setRole(5, 4, "user"),
    ]);
    expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1);
    expect(repo.userRows.filter(u => u.role === "admin")).toHaveLength(1);
  });
});
describe("published snapshot and CAS", () => {
  it("public documents remove all resource addresses and object keys", async () => {
    const view = (await service.catalog())[0];
    expect(view.document.resources[0]).not.toHaveProperty("url");
    expect(view.document.resources[1]).not.toHaveProperty("objectKey");
    expect(
      (await service.teacherGet(2, 1)).document.resources[1].objectKey
    ).toBe("learning/toolkit.md");
  });
  it("saving drafts cannot change public content or published revision", async () => {
    document.title = "Changed draft";
    const result = await service.teacherSave(2, 1, 1, document);
    expect(result.revision).toBe(2);
    expect((await service.course("test-course-1")).document.title).toBe(
      "Data Decision-Making"
    );
    expect((await service.course("test-course-1")).revision).toBe(1);
    await expect(service.teacherSave(2, 1, 1, document)).rejects.toMatchObject({
      code: "CONFLICT",
    });
  });
  it("publishes a CAS snapshot and rejects stale publish/unpublish", async () => {
    document.title = "Published update";
    await service.teacherSave(2, 1, 1, document);
    await expect(service.teacherPublish(2, 1, 1)).rejects.toMatchObject({
      code: "CONFLICT",
    });
    const result = await service.teacherPublish(2, 1, 2);
    expect(result.revision).toBe(3);
    expect((await service.course("test-course-1")).document.title).toBe(
      "Published update"
    );
    await expect(service.teacherUnpublish(2, 1, 2)).rejects.toMatchObject({
      code: "CONFLICT",
    });
    await service.teacherUnpublish(2, 1, 3);
    expect(await service.catalog()).toEqual([]);
    await expect(service.course("test-course-1")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(service.enroll(1, 1)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
  it("only one simultaneous save succeeds", async () => {
    const results = await Promise.allSettled([
      service.teacherSave(2, 1, 1, { ...document, title: "A" }),
      service.teacherSave(2, 1, 1, { ...document, title: "B" }),
    ]);
    expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1);
    expect(repo.courseRows[0].revision).toBe(2);
  });
  it("creates a minimally valid draft without fabricating an instructor", async () => {
    const created = await service.teacherCreate(2, "My course");
    expect(created.status).toBe("draft");
    expect(created.document.modules[0].lessons).toHaveLength(1);
    expect(created.document.instructor).toBe("");
    await expect(
      service.teacherPublish(2, created.id, created.revision)
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
describe("progress and completion", () => {
  it("enroll and complete are idempotent and save resume", async () => {
    await service.enroll(1, 1);
    await service.enroll(1, 1);
    await service.complete(1, 1, "m1-reading-1");
    await service.complete(1, 1, "m1-reading-1");
    expect(repo.enrollmentRows).toHaveLength(1);
    expect(await service.progress(1, 1)).toMatchObject({
      completedLessonIds: ["m1-reading-1"],
      lastLessonId: "m1-reading-1",
    });
  });
  it("filters obsolete completion and resume ids against the published snapshot", async () => {
    await service.enroll(1, 1);
    await repo.complete(1, 1, "removed");
    await repo.resume(1, 1, "removed");
    expect(await service.progress(1, 1)).toEqual({
      enrolled: true,
      completedLessonIds: [],
      lastLessonId: null,
    });
    await expect(service.complete(1, 1, "removed")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
  it("enforces 90–100 percent only for explicit media completion", async () => {
    repo.courseRows[0].publishedDocument!.modules[0].lessons.push({
      id: "media",
      title: "Media",
      kind: "video",
      minutes: 1,
      description: "",
      content: "Instruction",
      mediaUrl: "https://media.example.invalid/video.mp4",
      completionRule: "media",
    });
    await service.enroll(1, 1);
    for (const percent of [undefined, 0, 89, 101, NaN])
      await expect(
        service.complete(1, 1, "media", percent)
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await service.complete(1, 1, "media", 90);
    repo.courseRows[0].publishedDocument!.modules[0].lessons.find(
      l => l.id === "media"
    )!.completionRule = undefined;
    await service.complete(1, 1, "media");
  });
  it("submission is required, submitting auto-completes, redrafting removes its completion", async () => {
    await service.enroll(1, 1);
    await expect(service.complete(1, 1, "m1-project")).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    await service.saveProject(1, {
      courseId: 1,
      lessonId: "m1-project",
      response: "A useful decision brief",
      submit: true,
    });
    expect((await service.progress(1, 1)).completedLessonIds).toContain(
      "m1-project"
    );
    await service.complete(1, 1, "m1-project");
    await service.saveProject(1, {
      courseId: 1,
      lessonId: "m1-project",
      response: "A revision",
      submit: false,
    });
    expect((await service.progress(1, 1)).completedLessonIds).not.toContain(
      "m1-project"
    );
  });
  it("missing rules are manual even for project lessons", async () => {
    repo.courseRows[0].publishedDocument!.modules[0].lessons.find(
      l => l.id === "m1-project"
    )!.completionRule = undefined;
    await service.enroll(1, 1);
    await service.complete(1, 1, "m1-project");
    await service.saveProject(1, {
      courseId: 1,
      lessonId: "m1-project",
      response: "Draft",
      submit: false,
    });
    expect((await service.progress(1, 1)).completedLessonIds).toContain(
      "m1-project"
    );
  });
  it("resume cannot point to a draft-only lesson", async () => {
    repo.courseRows[0].draftDocument.modules[0].lessons.push({
      ...document.modules[0].lessons[0],
      id: "draft-only",
    });
    await service.enroll(1, 1);
    await expect(service.resume(1, 1, "draft-only")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});
describe("projects, review and downloads", () => {
  it("keeps responses private and filters drafts out of teacher review", async () => {
    await service.enroll(1, 1);
    await service.enroll(3, 1);
    await service.saveProject(1, {
      courseId: 1,
      lessonId: "m1-project",
      response: "Private draft",
      submit: false,
    });
    expect(await service.projects(3, 1)).toEqual([]);
    expect(await service.submissions(2, 1)).toEqual([]);
  });
  it("rejects empty submissions and responses on reading lessons", async () => {
    await service.enroll(1, 1);
    await expect(
      service.saveProject(1, {
        courseId: 1,
        lessonId: "m1-project",
        response: "  ",
        submit: true,
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      service.saveProject(1, {
        courseId: 1,
        lessonId: "m1-reading-1",
        response: "Wrong",
        submit: false,
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
  it("archives reviewed content and clears feedback on a new draft", async () => {
    await service.enroll(1, 1);
    const saved = await service.saveProject(1, {
      courseId: 1,
      lessonId: "m1-project",
      response: "Original",
      submit: true,
    });
    await expect(
      service.review(3, saved.id, "Unauthorized")
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    const reviewed = await service.review(2, saved.id, "Clear framing");
    expect(reviewed.status).toBe("reviewed");
    await service.saveProject(1, {
      courseId: 1,
      lessonId: "m1-project",
      response: "Changed",
      submit: false,
    });
    expect(
      repo.revisions.some(
        r =>
          r.status === "reviewed" &&
          r.response === "Original" &&
          r.feedback === "Clear framing"
      )
    ).toBe(true);
    expect((await service.projects(1, 1))[0]).toMatchObject({
      status: "draft",
      feedback: null,
      response: "Changed",
    });
    await expect(
      service.review(2, saved.id, "Cannot review draft")
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
  it("issues URLs only after enrollment and gate checks without fetching arbitrary URLs", async () => {
    await expect(service.download(1, 1, "ungated")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(issue).not.toHaveBeenCalled();
    await service.enroll(1, 1);
    expect(await service.download(1, 1, "ungated")).toEqual({
      url: "https://files.example.invalid/guide.md",
      fileName: "guide.md",
    });
    expect(issue).not.toHaveBeenCalled();
    await expect(service.download(1, 1, "gated")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(issue).not.toHaveBeenCalled();
    await service.saveProject(1, {
      courseId: 1,
      lessonId: "m1-project",
      response: "Submitted",
      submit: true,
    });
    expect((await service.download(1, 1, "gated")).fileName).toBe("toolkit.md");
    expect(issue).toHaveBeenCalledWith("learning/toolkit.md");
    await service.teacherUnpublish(2, 1, 1);
    await expect(service.download(1, 1, "gated")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
  it("reports only current published lessons", async () => {
    await service.enroll(1, 1);
    await service.complete(1, 1, "m1-reading-1");
    await repo.complete(1, 1, "removed");
    const report = await service.report(2, 1);
    expect(report.totalEnrollments).toBe(1);
    expect(report.learners[0]).toMatchObject({
      userId: 1,
      completedCount: 1,
      totalLessons: 40,
      percent: 3,
    });
  });
  it("updates onboarding and rejects unauthorized upload before storage", async () => {
    expect(await service.profile(1)).toEqual({ onboarded: false, goal: "" });
    await service.updateProfile(1, "My name", "Make better decisions");
    expect(await service.profile(1)).toEqual({
      onboarded: true,
      goal: "Make better decisions",
    });
    const upload = vi.fn();
    const uploadService = new LearningService(repo, issue, upload);
    await expect(
      uploadService.teacherUpload(1, {
        fileName: "x.txt",
        contentType: "text/plain",
        base64: "aGk=",
      })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(upload).not.toHaveBeenCalled();
  });
});
