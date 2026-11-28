// Unsaved text survives SPA navigation in this tab, never across browser sessions.
// The database remains the source of truth for saved/submitted responses.
const drafts = new Map<string, string>();
export function learnerDraftKey(
  userId: number,
  courseId: number,
  lessonId: string
) {
  return JSON.stringify([userId, courseId, lessonId]);
}
export function readLearnerDraft(key: string): string | undefined {
  return drafts.get(key);
}
export function keepLearnerDraft(key: string, text: string): void {
  drafts.set(key, text);
}
export function discardLearnerDraft(key: string): void {
  drafts.delete(key);
}
export function clearLearnerDrafts(): void {
  drafts.clear();
}
