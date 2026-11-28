import { describe, expect, it } from "vitest";
import type { CourseDocument } from "../../../../shared/learning";
import { changeCurriculum, moveItem, safeAssetUrl } from "./courseDraft";

function draft(): CourseDocument {
  return {
    title: "A clear decision",
    subtitle: "",
    description: "Original teaching",
    instructor: "Raj Academy",
    level: "All levels",
    estimatedHours: 1,
    demo: true,
    modules: [
      {
        id: "module-a",
        title: "First",
        description: "",
        lessons: [
          {
            id: "lesson-a",
            title: "Observe",
            kind: "reading",
            minutes: 5,
            description: "",
            content: "Observe first.",
          },
          {
            id: "lesson-b",
            title: "Choose",
            kind: "prompt",
            minutes: 5,
            description: "",
            content: "Choose next.",
            prompt: "What matters?",
          },
        ],
      },
      {
        id: "module-b",
        title: "Second",
        description: "",
        lessons: [
          {
            id: "lesson-c",
            title: "Practice",
            kind: "project",
            minutes: 10,
            description: "",
            content: "Practice it.",
          },
        ],
      },
    ],
    resources: [
      {
        id: "resource-a",
        title: "Workbook",
        description: "",
        requiredLessonId: "lesson-b",
        url: "https://example.com/workbook.pdf",
      },
    ],
  };
}

describe("teacher draft editing", () => {
  it("reorders modules without changing lesson IDs, resource IDs, or gates", () => {
    const original = draft();
    const next = changeCurriculum(original, modules => moveItem(modules, 0, 1));
    expect(next.modules.map(module => module.id)).toEqual([
      "module-b",
      "module-a",
    ]);
    expect(next.modules[1].lessons.map(lesson => lesson.id)).toEqual([
      "lesson-a",
      "lesson-b",
    ]);
    expect(next.resources).toEqual(original.resources);
    expect(original.modules.map(module => module.id)).toEqual([
      "module-a",
      "module-b",
    ]);
  });
  it("reorders lessons without changing completion gate references", () => {
    const next = changeCurriculum(draft(), modules =>
      modules.map(module =>
        module.id === "module-a"
          ? { ...module, lessons: moveItem(module.lessons, 0, 1) }
          : module
      )
    );
    expect(next.modules[0].lessons.map(lesson => lesson.id)).toEqual([
      "lesson-b",
      "lesson-a",
    ]);
    expect(next.resources[0].requiredLessonId).toBe("lesson-b");
  });
  it("clears only gates for explicitly removed lessons and preserves attachments", () => {
    const original = draft();
    const next = changeCurriculum(original, modules =>
      modules.filter(module => module.id !== "module-a")
    );
    expect(next.resources[0].requiredLessonId).toBeUndefined();
    expect(next.resources[0].id).toBe("resource-a");
    expect(next.resources[0].url).toBe("https://example.com/workbook.pdf");
    expect(original.resources[0].requiredLessonId).toBe("lesson-b");
  });
  it("keeps gates when an unrelated lesson is removed", () => {
    const next = changeCurriculum(draft(), modules =>
      modules.filter(module => module.id !== "module-b")
    );
    expect(next.resources[0].requiredLessonId).toBe("lesson-b");
  });
  it("leaves arrays unchanged when a reorder is out of bounds", () => {
    const items = ["a", "b"];
    expect(moveItem(items, 0, -1)).toBe(items);
    expect(moveItem(items, 1, 1)).toBe(items);
    expect(moveItem(items, -1, 1)).toBe(items);
    expect(moveItem(items, 4, -1)).toBe(items);
  });
});

describe("draft media URLs", () => {
  it("allows HTTPS media and validated storage paths", () => {
    expect(safeAssetUrl("https://example.com/lesson.mp4")).toBe(
      "https://example.com/lesson.mp4"
    );
    expect(safeAssetUrl("/media/learning/1/lesson.mp4")).toBe(
      "/media/learning/1/lesson.mp4"
    );
    expect(safeAssetUrl("/manus-storage/learning/1/lesson.mp4")).toBe(
      "/manus-storage/learning/1/lesson.mp4"
    );
  });
  it.each([
    "javascript:alert(1)",
    "data:text/html,hello",
    "http://example.com/video.mp4",
    "https://user:password@example.com/video.mp4",
    "//example.com/video.mp4",
    "/manus-storage/../secret",
    "/arbitrary-local-file",
    " https://example.com/video.mp4",
    "https://example.com/video.mp4\n",
    "/manus-storage/a\\b.mp4",
  ])("rejects an unsafe or unsupported source: %s", url => {
    expect(safeAssetUrl(url)).toBeUndefined();
  });
});
