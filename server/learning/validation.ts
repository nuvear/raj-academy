import { z } from "zod";
import { TRPCError } from "@trpc/server";
import type { CourseDocument, CourseView, Lesson } from "../../shared/learning";
import type { CourseRow } from "../../drizzle/schema";
import { storageKeyFromUrl } from "./assets";

export const idSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(
    /^[A-Za-z0-9_-]+$/,
    "Use letters, numbers, dashes or underscores for IDs"
  );
const STORAGE_PATH =
  /^(?:\/[A-Za-z0-9_-]+)?\/(?:media|manus-storage)\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*$/;

export function safeAssetUrl(value: string): boolean {
  if (STORAGE_PATH.test(value)) {
    return !value
      .split("/")
      .some(segment => segment === "." || segment === "..");
  }
  if (value !== value.trim() || /[\x00-\x20\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !!url.hostname &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
const assetUrl = z
  .string()
  .max(2048)
  .refine(safeAssetUrl, "Use an HTTPS URL or safe /media/ path");
const optionalUrl = assetUrl.optional();
const lessonSchema = z
  .object({
    id: idSchema,
    title: z.string().trim().min(1).max(250),
    kind: z.enum(["reading", "video", "audio", "prompt", "project"]),
    minutes: z.number().int().min(0).max(600),
    description: z.string().max(10000),
    content: z.string().max(100000),
    mediaUrl: optionalUrl,
    posterUrl: optionalUrl,
    prompt: z.string().max(30000).optional(),
    completionRule: z.enum(["manual", "media", "submission"]).optional(),
  })
  .strict()
  .superRefine((lesson, ctx) => {
    if (
      lesson.completionRule === "media" &&
      lesson.kind !== "video" &&
      lesson.kind !== "audio"
    )
      ctx.addIssue({
        code: "custom",
        message: "Media completion only applies to video/audio",
      });
    if (
      lesson.completionRule === "submission" &&
      lesson.kind !== "project" &&
      lesson.kind !== "prompt"
    )
      ctx.addIssue({
        code: "custom",
        message: "Submission completion requires a project or prompt",
      });
  });
export const courseDocumentSchema = z
  .object({
    title: z.string().trim().min(1).max(250),
    subtitle: z.string().max(1000),
    description: z.string().max(30000),
    instructor: z.string().max(250),
    level: z.string().max(100),
    estimatedHours: z.number().min(0).max(10000),
    demo: z.boolean(),
    modules: z
      .array(
        z
          .object({
            id: idSchema,
            title: z.string().trim().min(1).max(250),
            description: z.string().max(10000),
            lessons: z.array(lessonSchema).max(200),
          })
          .strict()
      )
      .max(100),
    resources: z
      .array(
        z
          .object({
            id: idSchema,
            title: z.string().trim().min(1).max(250),
            description: z.string().max(10000),
            url: optionalUrl,
            objectKey: z
              .string()
              .max(512)
              .regex(/^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*$/)
              .refine(
                key =>
                  !key.split("/").some(part => part === "." || part === "..")
              )
              .optional(),
            fileName: z.string().max(255).optional(),
            requiredLessonId: idSchema.optional(),
          })
          .strict()
      )
      .max(200),
  })
  .strict()
  .superRefine((doc, ctx) => {
    const ids = new Set<string>();
    const lessonIds = new Set(
      doc.modules.flatMap(m => m.lessons.map(l => l.id))
    );
    for (const item of [
      ...doc.modules,
      ...doc.modules.flatMap(m => m.lessons),
      ...doc.resources,
    ]) {
      if (ids.has(item.id))
        ctx.addIssue({ code: "custom", message: `Duplicate ID: ${item.id}` });
      ids.add(item.id);
    }
    for (const resource of doc.resources) {
      if (
        resource.requiredLessonId &&
        !lessonIds.has(resource.requiredLessonId)
      )
        ctx.addIssue({
          code: "custom",
          message: `Unknown gate lesson: ${resource.requiredLessonId}`,
        });
      if (resource.objectKey && resource.url) {
        let derived: string | undefined;
        try {
          derived = storageKeyFromUrl(resource.url);
        } catch {
          derived = undefined;
        }
        if (derived !== resource.objectKey) {
          ctx.addIssue({
            code: "custom",
            message: "Resource object key and storage URL must match",
          });
        }
      }
    }
  });
export function validatePublish(document: CourseDocument): void {
  const result = courseDocumentSchema.safeParse(document);
  if (!result.success)
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: result.error.issues.map(i => i.message).join("; "),
    });
  if (
    !document.description.trim() ||
    !document.modules.length ||
    document.modules.some(m => !m.lessons.length)
  )
    fail(
      "A published course needs a description and at least one lesson in every module"
    );
  for (const lesson of document.modules.flatMap(m => m.lessons)) {
    if (!lesson.content.trim())
      fail(`Lesson ${lesson.title} needs instructional content`);
    if (
      (lesson.kind === "video" || lesson.kind === "audio") &&
      !lesson.mediaUrl
    )
      fail(`Lesson ${lesson.title} needs a usable media URL`);
    if (lesson.kind === "prompt" && !lesson.prompt?.trim())
      fail(`Lesson ${lesson.title} needs a prompt`);
    if (
      lesson.completionRule === "media" &&
      lesson.kind !== "video" &&
      lesson.kind !== "audio"
    )
      fail("Media completion only applies to video/audio");
    if (
      lesson.completionRule === "submission" &&
      lesson.kind !== "project" &&
      lesson.kind !== "prompt"
    )
      fail("Submission completion requires a project or prompt");
  }
  for (const resource of document.resources)
    if (!resource.url && !resource.objectKey)
      fail(`Resource ${resource.title} needs a download asset`);
}
function fail(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}
export function courseView(row: CourseRow, published = false): CourseView {
  const document = published ? row.publishedDocument : row.draftDocument;
  if (!document)
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Published course not found",
    });
  return {
    id: row.id,
    slug: row.slug,
    status: row.status,
    revision: published
      ? (row.publishedRevision ?? row.revision)
      : row.revision,
    document: published
      ? {
          ...document,
          resources: document.resources.map(
            ({ url: _url, objectKey: _key, ...resource }) => resource
          ),
        }
      : document,
  };
}
export function lessonById(document: CourseDocument, id: string): Lesson {
  const lesson = document.modules
    .flatMap(m => m.lessons)
    .find(l => l.id === id);
  if (!lesson)
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Published lesson not found",
    });
  return lesson;
}
export function minimalDocument(title: string): CourseDocument {
  return {
    title,
    subtitle: "",
    description: "",
    instructor: "",
    level: "All levels",
    estimatedHours: 0,
    demo: false,
    modules: [
      {
        id: "module-1",
        title: "Getting started",
        description: "",
        lessons: [
          {
            id: "lesson-1",
            title: "Your first lesson",
            kind: "reading",
            minutes: 5,
            description: "",
            content: "",
            completionRule: "manual",
          },
        ],
      },
    ],
    resources: [],
  };
}
