import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  allLessons,
  completionPercent,
  resourceUnlocked,
  type CourseDocument,
} from "../shared/learning";

const document: CourseDocument = {
  title: "Contract fixture",
  subtitle: "",
  description: "Synthetic unit fixture",
  instructor: "",
  level: "",
  estimatedHours: 1,
  demo: true,
  modules: [
    {
      id: "m",
      title: "Module",
      description: "",
      lessons: ["a", "b", "c"].map(id => ({
        id,
        title: id,
        kind: "reading" as const,
        minutes: 1,
        description: "",
        content: "Fixture",
        completionRule: "manual" as const,
      })),
    },
  ],
  resources: [],
};

describe("learner interface contracts", () => {
  it("serves a manifest matching every declared page route, excluding the 404-only route", () => {
    const app = readFileSync(
      new URL("../client/src/App.tsx", import.meta.url),
      "utf8"
    );
    const expected = Array.from(
      app.matchAll(/<Route\s+path="([^"]+)"/g),
      match => match[1]
    )
      .filter(path => path !== "/404")
      .sort();
    const manifest = JSON.parse(
      readFileSync(
        new URL("../client/public/manus-routes.json", import.meta.url),
        "utf8"
      )
    ) as { routes: { path: string; title: string }[] };
    expect(manifest.routes.map(route => route.path).sort()).toEqual(expected);
    expect(new Set(expected).size).toBe(expected.length);
    expect(
      manifest.routes.every(
        route =>
          route.title &&
          route.path.startsWith("/") &&
          !route.path.startsWith("/api/")
      )
    ).toBe(true);
  });
  it("calculates current-course progress without duplicate or removed IDs", () => {
    expect(allLessons(document).map(lesson => lesson.id)).toEqual([
      "a",
      "b",
      "c",
    ]);
    expect(completionPercent(document, ["a", "a", "removed"])).toBe(33);
    expect(completionPercent(document, ["a", "b", "c", "removed"])).toBe(100);
    expect(completionPercent({ ...document, modules: [] }, ["a"])).toBe(0);
  });
  it("treats resource helper as gate state, not authentication or enrollment authorization", () => {
    const open = { id: "open", title: "Open", description: "" };
    const gated = { ...open, id: "gated", requiredLessonId: "b" };
    expect(resourceUnlocked(open, [])).toBe(true);
    expect(resourceUnlocked(gated, ["a"])).toBe(false);
    expect(resourceUnlocked(gated, ["b"])).toBe(true);
  });
});
