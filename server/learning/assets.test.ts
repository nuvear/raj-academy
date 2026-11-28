import { beforeEach, describe, expect, it, vi } from "vitest";
import { LearningService } from "./service";
import { MemoryRepository } from "./testing";
import { buildDemoDocument } from "./demo";
import { documentStorageKeys, storageKeyFromUrl } from "./assets";
import type { CourseDocument } from "../../shared/learning";
let repo: MemoryRepository;
let service: LearningService;
let own: CourseDocument;
let issue: ReturnType<typeof vi.fn>;
const foreignKey = "learning/3/teacher-two-secret.md";
beforeEach(() => {
  repo = new MemoryRepository();
  own = buildDemoDocument();
  repo.addCourse(own, 2);
  repo.addCourse(own, 3);
  repo.uploadOwners.set(foreignKey, 3);
  repo.assetGrants.push({
    courseId: 2,
    objectKey: foreignKey,
    source: "upload",
  });
  repo.courseRows[1].status = "unpublished";
  issue = vi.fn().mockResolvedValue("https://signed.example.invalid/file");
  service = new LearningService(repo, issue);
});
describe("storage asset ownership and grants", () => {
  it.each(["objectKey", "relativeUrl", "absoluteUrl", "media", "poster"])(
    "T1 cannot attach a T2 key through %s",
    async variant => {
      const doc = structuredClone(own);
      if (variant === "objectKey")
        doc.resources.push({
          id: "foreign",
          title: "Foreign",
          description: "",
          objectKey: foreignKey,
        });
      if (variant === "relativeUrl")
        doc.resources.push({
          id: "foreign",
          title: "Foreign",
          description: "",
          url: `/manus-storage/${foreignKey}`,
        });
      if (variant === "absoluteUrl")
        doc.resources.push({
          id: "foreign",
          title: "Foreign",
          description: "",
          url: `https://project.example.invalid/manus-storage/${foreignKey}`,
        });
      if (variant === "media")
        Object.assign(doc.modules[0].lessons[0], {
          kind: "video",
          mediaUrl: `/manus-storage/${foreignKey}`,
          completionRule: "media",
        });
      if (variant === "poster")
        doc.modules[0].lessons[0].posterUrl = `/manus-storage/${foreignKey}`;
      await expect(service.teacherSave(2, 1, 1, doc)).rejects.toMatchObject({
        code: "FORBIDDEN",
      });
      expect(repo.courseRows[0].revision).toBe(1);
      expect(await repo.hasAssetGrant(1, foreignKey)).toBe(false);
    }
  );
  it("publish revalidates key authority even if a bad draft bypassed the save route", async () => {
    repo.courseRows[0].draftDocument.resources.push({
      id: "foreign",
      title: "Foreign",
      description: "",
      url: `/manus-storage/${foreignKey}`,
    });
    await expect(service.teacherPublish(2, 1, 1)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(repo.courseRows[0].revision).toBe(1);
  });
  it("issuance never signs an ungranted objectKey or URL-only key", async () => {
    repo.courseRows[0].publishedDocument!.resources = [
      {
        id: "foreign",
        title: "Foreign",
        description: "",
        objectKey: foreignKey,
      },
    ];
    await service.enroll(1, 1);
    await expect(service.download(1, 1, "foreign")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    repo.courseRows[0].publishedDocument!.resources[0] = {
      id: "foreign",
      title: "Foreign",
      description: "",
      url: `/manus-storage/${foreignKey}`,
    };
    await expect(service.download(1, 1, "foreign")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(issue).not.toHaveBeenCalled();
  });
  it("own indexed uploads can be attached, published and issued after enrollment", async () => {
    const key = "learning/2/own.md";
    repo.uploadOwners.set(key, 2);
    own.resources.push({
      id: "own",
      title: "Own",
      description: "",
      url: `/manus-storage/${key}`,
      objectKey: key,
    });
    await service.teacherSave(2, 1, 1, own);
    expect(await repo.hasAssetGrant(1, key)).toBe(true);
    await service.teacherPublish(2, 1, 2);
    await service.enroll(1, 1);
    await service.download(1, 1, "own");
    expect(issue).toHaveBeenCalledWith(key);
  });
  it("admins can explicitly grant known assets, but neither admin nor teacher can claim arbitrary keys", async () => {
    own.resources.push({
      id: "shared",
      title: "Shared",
      description: "",
      objectKey: foreignKey,
    });
    await service.teacherSave(4, 1, 1, own);
    expect(await repo.hasAssetGrant(1, foreignKey)).toBe(true);
    own.resources[0].objectKey = "unknown/unregistered.md";
    await expect(service.teacherSave(4, 1, 2, own)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(service.teacherSave(2, 1, 2, own)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
  it("explicit seeded course grants work for null-owner administration and learner issuance", async () => {
    const key = "learning/demo/original/workbook.md";
    repo.courseRows[0].ownerId = null;
    repo.assetGrants.push({ courseId: 1, objectKey: key, source: "seed" });
    own.resources.push({
      id: "seed",
      title: "Seed",
      description: "",
      objectKey: key,
    });
    await service.teacherSave(4, 1, 1, own);
    await service.teacherPublish(4, 1, 2);
    await service.enroll(1, 1);
    await service.download(1, 1, "seed");
    expect(issue).toHaveBeenCalledWith(key);
  });
  it("stale CAS rolls back newly created asset grants", async () => {
    const key = "learning/2/own.md";
    repo.uploadOwners.set(key, 2);
    own.resources.push({
      id: "own",
      title: "Own",
      description: "",
      objectKey: key,
    });
    await service.teacherUnpublish(2, 1, 1);
    await expect(service.teacherSave(2, 1, 1, own)).rejects.toMatchObject({
      code: "CONFLICT",
    });
    expect(await repo.hasAssetGrant(1, key)).toBe(false);
  });
  it("rejects encoded storage keys, query laundering and inconsistent identifiers", () => {
    for (const url of [
      "https://example.invalid/manus-storage/a%2fb",
      "https://example.invalid/manus-storage/a?x=1",
      "/manus-storage/../a",
    ])
      expect(() => storageKeyFromUrl(url)).toThrow();
    own.resources.push({
      id: "bad",
      title: "Bad",
      description: "",
      url: "/manus-storage/learning/a",
      objectKey: "learning/b",
    });
    expect(() => documentStorageKeys(own)).toThrow();
  });
});
