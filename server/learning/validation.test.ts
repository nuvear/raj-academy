import { describe, expect, it } from "vitest";
import {
  courseDocumentSchema,
  minimalDocument,
  safeAssetUrl,
  validatePublish,
} from "./validation";
import { buildDemoDocument } from "./demo";
import { allLessons, moduleTitles } from "../../shared/learning";

describe("course validation", () => {
  it("preserves all eight module names and supplies 40 original lessons without fake media", () => {
    const doc = buildDemoDocument();
    validatePublish(doc);
    expect(doc.demo).toBe(true);
    expect(doc.instructor).toBe("");
    expect(doc.modules.map(m => m.title)).toEqual(moduleTitles);
    expect(allLessons(doc)).toHaveLength(40);
    expect(allLessons(doc).every(l => l.content.length > 300)).toBe(true);
    expect(
      allLessons(doc).some(
        l => l.kind === "video" || l.kind === "audio" || l.mediaUrl
      )
    ).toBe(false);
    expect(
      doc.modules.every(
        m =>
          m.lessons.some(l => l.kind === "prompt" && l.prompt) &&
          m.lessons.some(
            l => l.kind === "project" && l.completionRule === "submission"
          )
      )
    ).toBe(true);
  });
  it.each([
    "https://example.invalid/a.pdf",
    "/media/learning/file.pdf",
    "/academy/media/file-123",
    "/manus-storage/learning/file.pdf",
    "/manus-storage/file-123",
  ])("allows asset %s", value => expect(safeAssetUrl(value)).toBe(true));
  it.each([
    "http://example.invalid/a",
    "javascript:alert(1)",
    "data:text/html,hi",
    "//example.invalid/a",
    "/resources/file.md",
    "/manus-storage/../secret",
    "/manus-storage/a/./b",
    "/manus-storage/a%2f..",
    "https://user:password@example.invalid/a",
    " https://example.invalid/a",
    "https://example.invalid/a\\b",
  ])("rejects asset %s", value => expect(safeAssetUrl(value)).toBe(false));
  it("permits empty draft prose but not an unpublishable draft", () => {
    const doc = minimalDocument("Draft");
    expect(courseDocumentSchema.safeParse(doc).success).toBe(true);
    expect(() => validatePublish(doc)).toThrow();
  });
  it("rejects duplicate identifiers across modules, lessons and resources", () => {
    const doc = buildDemoDocument();
    doc.resources.push({
      id: doc.modules[0].id,
      title: "Duplicate",
      description: "",
      url: "https://example.invalid/a",
    });
    expect(courseDocumentSchema.safeParse(doc).success).toBe(false);
  });
  it("rejects missing gate lessons and mismatched object keys", () => {
    const doc = buildDemoDocument();
    doc.resources = [
      {
        id: "resource",
        title: "Resource",
        description: "",
        url: "https://example.invalid/a",
        requiredLessonId: "missing",
      },
    ];
    expect(courseDocumentSchema.safeParse(doc).success).toBe(false);
    doc.resources = [
      {
        id: "resource",
        title: "Resource",
        description: "",
        objectKey: "learning/a.md",
        url: "/manus-storage/learning/b.md",
      },
    ];
    expect(courseDocumentSchema.safeParse(doc).success).toBe(false);
  });
  it("rejects incompatible completion rules at draft save time", () => {
    const doc = buildDemoDocument();
    doc.modules[0].lessons[0].completionRule = "media";
    expect(courseDocumentSchema.safeParse(doc).success).toBe(false);
    doc.modules[0].lessons[0].completionRule = "submission";
    expect(courseDocumentSchema.safeParse(doc).success).toBe(false);
  });
  it("requires real media URLs and prompt text on publish", () => {
    const doc = buildDemoDocument();
    doc.modules[0].lessons[0].kind = "video";
    expect(() => validatePublish(doc)).toThrow("usable media URL");
    doc.modules[0].lessons[0].mediaUrl = "https://example.invalid/video.mp4";
    validatePublish(doc);
    doc.modules[0].lessons[3].prompt = "";
    expect(() => validatePublish(doc)).toThrow("needs a prompt");
  });
  it("requires nonempty publish modules, lessons, content and resource assets", () => {
    const doc = buildDemoDocument();
    doc.modules[0].lessons = [];
    expect(() => validatePublish(doc)).toThrow();
    const other = buildDemoDocument();
    other.modules[0].lessons[0].content = " ";
    expect(() => validatePublish(other)).toThrow("instructional content");
    const resourceDoc = buildDemoDocument();
    resourceDoc.resources.push({
      id: "empty",
      title: "Empty",
      description: "",
    });
    expect(() => validatePublish(resourceDoc)).toThrow("download asset");
  });
  it("rejects unknown fields and invalid numeric values", () => {
    expect(
      courseDocumentSchema.safeParse({ ...buildDemoDocument(), ownerId: 123 })
        .success
    ).toBe(false);
    const doc = buildDemoDocument();
    doc.modules[0].lessons[0].minutes = -1;
    expect(courseDocumentSchema.safeParse(doc).success).toBe(false);
  });
});
