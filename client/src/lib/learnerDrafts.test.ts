import { afterEach, describe, expect, it } from "vitest";
import {
  learnerDraftKey,
  readLearnerDraft,
  keepLearnerDraft,
  discardLearnerDraft,
  clearLearnerDrafts,
} from "./learnerDrafts";
afterEach(clearLearnerDrafts);
describe("transient learner drafts", () => {
  it("retains unsaved text across editor mounts in the same tab", () => {
    const key = learnerDraftKey(1, 2, "lesson");
    keepLearnerDraft(key, "Unsaved synthetic fixture");
    expect(readLearnerDraft(key)).toBe("Unsaved synthetic fixture");
  });
  it("isolates users, courses and lessons", () => {
    keepLearnerDraft(learnerDraftKey(1, 2, "lesson"), "Private fixture");
    for (const key of [
      learnerDraftKey(2, 2, "lesson"),
      learnerDraftKey(1, 3, "lesson"),
      learnerDraftKey(1, 2, "other"),
    ])
      expect(readLearnerDraft(key)).toBeUndefined();
  });
  it("discards an explicit draft without clearing another lesson", () => {
    const a = learnerDraftKey(1, 2, "a"),
      b = learnerDraftKey(1, 2, "b");
    keepLearnerDraft(a, "A");
    keepLearnerDraft(b, "B");
    discardLearnerDraft(a);
    expect(readLearnerDraft(a)).toBeUndefined();
    expect(readLearnerDraft(b)).toBe("B");
  });
  it("erases all unsaved text on logout", () => {
    const key = learnerDraftKey(1, 2, "lesson");
    keepLearnerDraft(key, "Fixture");
    clearLearnerDrafts();
    expect(readLearnerDraft(key)).toBeUndefined();
  });
});
