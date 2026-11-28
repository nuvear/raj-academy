import type { CourseDocument, CourseModule } from "@shared/learning";

/** Reordering preserves identifiers; explicitly removed lessons lose their resource gates. */
export function changeCurriculum(
  document: CourseDocument,
  change: (modules: CourseModule[]) => CourseModule[]
): CourseDocument {
  const modules = change(document.modules);
  const lessonIds = new Set(
    modules.flatMap(module => module.lessons.map(lesson => lesson.id))
  );
  return {
    ...document,
    modules,
    resources: document.resources.map(resource =>
      resource.requiredLessonId && !lessonIds.has(resource.requiredLessonId)
        ? { ...resource, requiredLessonId: undefined }
        : resource
    ),
  };
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const destination = index + direction;
  if (
    index < 0 ||
    index >= items.length ||
    destination < 0 ||
    destination >= items.length
  )
    return items;
  const next = [...items];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}

const STORAGE_PATH =
  /^(?:\/[A-Za-z0-9_-]+)?\/(?:media|manus-storage)\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*$/;

export function safeAssetUrl(url?: string) {
  if (!url || url !== url.trim() || /[\x00-\x20\\]/.test(url)) return undefined;
  if (STORAGE_PATH.test(url)) {
    return url.split("/").some(segment => segment === "." || segment === "..")
      ? undefined
      : url;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" &&
      parsed.hostname &&
      !parsed.username &&
      !parsed.password
      ? url
      : undefined;
  } catch {
    return undefined;
  }
}
