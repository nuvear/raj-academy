export type LessonKind = "reading" | "video" | "audio" | "prompt" | "project";
export type LearningRole = "user" | "teacher" | "admin";
export interface Lesson {
  id: string;
  title: string;
  kind: LessonKind;
  minutes: number;
  description: string;
  content: string;
  mediaUrl?: string;
  posterUrl?: string;
  prompt?: string;
  completionRule?: "manual" | "media" | "submission";
}
export interface CourseModule {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}
export interface CourseResource {
  id: string;
  title: string;
  description: string;
  url?: string;
  objectKey?: string;
  fileName?: string;
  requiredLessonId?: string;
}
export interface CourseDocument {
  title: string;
  subtitle: string;
  description: string;
  instructor: string;
  level: string;
  estimatedHours: number;
  demo: boolean;
  modules: CourseModule[];
  resources: CourseResource[];
}
export interface CourseView {
  id: number;
  slug: string;
  status: "draft" | "published" | "unpublished";
  revision: number;
  document: CourseDocument;
}
export interface LearnerProgress {
  enrolled: boolean;
  completedLessonIds: string[];
  lastLessonId: string | null;
}
export interface ProjectResponse {
  id: number;
  courseId: number;
  lessonId: string;
  response: string;
  status: "draft" | "submitted" | "reviewed";
  feedback: string | null;
  updatedAt: Date;
}
export const moduleTitles = [
  "Own the Decision",
  "Read Reality",
  "Untangle Your Decision",
  "Expand—Generate Options",
  "Contract—Narrow Options",
  "Act—Commit to a Direction",
  "Close the Loop",
  "Activate Your Decision OS With AI",
];
export function allLessons(document: CourseDocument): Lesson[] {
  return document.modules.flatMap(module => module.lessons);
}
export function completionPercent(
  document: CourseDocument,
  completedIds: string[]
): number {
  const lessons = allLessons(document);
  if (!lessons.length) return 0;
  const completed = new Set(completedIds);
  return Math.round(
    (lessons.filter(lesson => completed.has(lesson.id)).length /
      lessons.length) *
      100
  );
}
export function resourceUnlocked(
  resource: CourseResource,
  completedIds: string[]
): boolean {
  return (
    !resource.requiredLessonId ||
    completedIds.includes(resource.requiredLessonId)
  );
}
