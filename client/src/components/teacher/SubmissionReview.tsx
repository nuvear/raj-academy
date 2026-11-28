import { useEffect, useState, type FormEvent } from "react";
import { Streamdown } from "streamdown";
import { trpc } from "@/lib/trpc";
import type { ProjectResponse } from "@shared/learning";
import { TextField } from "./EditorPrimitives";
import { TeacherError } from "./TeacherAccess";

export type TeacherSubmission = ProjectResponse & {
  userName: string | null;
  lessonTitle: string;
};

export default function SubmissionReview({
  submission,
  courseId,
}: {
  submission: TeacherSubmission;
  courseId: number;
}) {
  const utils = trpc.useUtils();
  const review = trpc.teacher.review.useMutation();
  const [feedback, setFeedback] = useState(submission.feedback ?? "");
  const [saved, setSaved] = useState(false);
  const [expanded, setExpanded] = useState(submission.status === "submitted");
  useEffect(() => {
    setFeedback(submission.feedback ?? "");
  }, [submission.id, submission.feedback]);
  async function saveFeedback(event: FormEvent) {
    event.preventDefault();
    if (!feedback.trim()) return;
    setSaved(false);
    try {
      await review.mutateAsync({
        submissionId: submission.id,
        feedback: feedback.trim(),
      });
      setSaved(true);
      await utils.teacher.submissions.invalidate({ id: courseId });
    } catch {
      /* Keep the feedback draft and show the mutation error. */
    }
  }
  return (
    <article className="teacher-submission">
      <header className="teacher-submission-header">
        <div>
          <span
            className={`pill teacher-status teacher-status-${submission.status}`}
          >
            {submission.status === "submitted"
              ? "Awaiting feedback"
              : submission.status}
          </span>
          <h3>{submission.userName || "Learner"}</h3>
          <p>
            {submission.lessonTitle || "Untitled lesson"} ·{" "}
            {new Date(submission.updatedAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <button
          type="button"
          className="button button-secondary"
          aria-expanded={expanded}
          aria-controls={`submission-${submission.id}`}
          onClick={() => setExpanded(value => !value)}
        >
          {expanded ? "Close response" : "Read response"}
        </button>
      </header>
      {expanded && (
        <div id={`submission-${submission.id}`}>
          <div className="teacher-submission-response">
            <span className="eyebrow">Learner response</span>
            <Streamdown>
              {submission.response || "*No response text.*"}
            </Streamdown>
          </div>
          <form onSubmit={saveFeedback} className="teacher-feedback-form">
            <TextField
              label="Your feedback"
              multiline
              rows={5}
              maxLength={30000}
              value={feedback}
              onChange={event => {
                setFeedback(event.target.value);
                setSaved(false);
              }}
              disabled={review.isPending}
              placeholder="Notice what is working. Offer a question or one useful next step."
              hint="Feedback is private to this learner and visible after you save it."
              required
            />
            {review.error && <TeacherError error={review.error} />}
            {saved && (
              <p className="teacher-inline-success" role="status">
                Feedback saved and shared with the learner.
              </p>
            )}
            <button
              type="submit"
              className="button button-dark"
              disabled={
                review.isPending ||
                !feedback.trim() ||
                feedback.trim() === (submission.feedback ?? "")
              }
            >
              {review.isPending
                ? "Saving feedback…"
                : submission.status === "reviewed"
                  ? "Update feedback"
                  : "Save feedback & mark reviewed"}
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
