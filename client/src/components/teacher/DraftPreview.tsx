import { useState } from "react";
import { Copy, Check, LockKeyhole } from "lucide-react";
import { Streamdown } from "streamdown";
import type { CourseDocument } from "@shared/learning";
import { allLessons } from "@shared/learning";
import DraftMedia from "./DraftMedia";

export default function DraftPreview({
  document,
  dirty,
}: {
  document: CourseDocument;
  dirty: boolean;
}) {
  const lessons = allLessons(document);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const lesson = lessons.find(item => item.id === selectedId) ?? lessons[0];
  async function copyPrompt() {
    if (!lesson?.prompt) return;
    try {
      await navigator.clipboard.writeText(lesson.prompt);
      setCopied(true);
      setCopyError("");
    } catch {
      setCopyError(
        "Clipboard access is unavailable. Select the prompt below and copy it manually."
      );
    }
  }
  return (
    <section className="teacher-draft-preview">
      <div className="teacher-preview-notice">
        <LockKeyhole size={16} />
        <p>
          Private draft preview ·{" "}
          {dirty ? "Includes your unsaved edits" : "Saved draft"}. This is not
          the published course.
        </p>
      </div>
      <div className="teacher-preview-heading">
        <span className="eyebrow">
          {document.level || "Your learning journey"}
          {document.demo ? " · Demonstration" : ""}
        </span>
        <h2 className="serif">{document.title || "Untitled course"}</h2>
        <p>{document.subtitle}</p>
        <small>
          {document.instructor || "Your instructor"} · {document.estimatedHours}{" "}
          hours
        </small>
        {document.description && (
          <details className="teacher-preview-about">
            <summary>About this course</summary>
            <div className="teacher-preview-prose">
              <Streamdown>{document.description}</Streamdown>
            </div>
          </details>
        )}
      </div>
      <div className="teacher-preview-grid">
        <nav className="teacher-preview-syllabus" aria-label="Draft syllabus">
          {document.modules.map((module, index) => (
            <div key={module.id}>
              <h3>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {module.title || "Untitled module"}
              </h3>
              {module.lessons.map(item => (
                <button
                  key={item.id}
                  className={
                    lesson?.id === item.id ? "teacher-preview-active" : ""
                  }
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setCopied(false);
                    setCopyError("");
                  }}
                  aria-current={lesson?.id === item.id ? "step" : undefined}
                >
                  <span>{item.title || "Untitled lesson"}</span>
                  <small>
                    {item.kind} · {item.minutes} min
                  </small>
                </button>
              ))}
            </div>
          ))}
          {!lessons.length && (
            <p className="teacher-small">
              Add a lesson to explore its reading experience here.
            </p>
          )}
        </nav>
        <article className="teacher-preview-reading">
          {lesson ? (
            <>
              <span className="eyebrow">
                {lesson.kind} · {lesson.minutes} minutes
              </span>
              <h3 className="serif">{lesson.title}</h3>
              {lesson.description && (
                <p className="teacher-preview-description">
                  {lesson.description}
                </p>
              )}
              {(lesson.kind === "audio" || lesson.kind === "video") && (
                <DraftMedia
                  key={`${lesson.id}-${lesson.mediaUrl ?? ""}`}
                  lesson={lesson}
                />
              )}
              <div className="teacher-preview-prose">
                <Streamdown>
                  {lesson.content ||
                    "*Your lesson body will appear here. Return to the editor to give this page its first words.*"}
                </Streamdown>
              </div>
              {lesson.kind === "prompt" && (
                <div className="teacher-prompt">
                  <div className="teacher-section-title">
                    <span className="eyebrow">Take this prompt with you</span>
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => void copyPrompt()}
                      disabled={!lesson.prompt}
                    >
                      {copied ? <Check size={15} /> : <Copy size={15} />}
                      {copied ? "Copied" : "Copy prompt"}
                    </button>
                  </div>
                  <pre>{lesson.prompt || "Add a prompt in the editor."}</pre>
                  {copyError && (
                    <p role="alert" className="teacher-inline-error">
                      {copyError}
                    </p>
                  )}
                </div>
              )}
              {(lesson.kind === "project" ||
                (lesson.kind === "prompt" &&
                  lesson.completionRule === "submission")) && (
                <div className="teacher-preview-project">
                  <label htmlFor={`preview-response-${lesson.id}`}>
                    Your response
                  </label>
                  <textarea
                    id={`preview-response-${lesson.id}`}
                    rows={5}
                    placeholder="Learners will write their private project response here."
                    disabled
                  />
                  <small>
                    Preview only. Responses and completion are not saved from
                    the teaching desk.
                  </small>
                </div>
              )}
              <div className="teacher-preview-completion">
                <span>
                  Completion:{" "}
                  {lesson.completionRule === "media"
                    ? "play at least 90% of the media"
                    : lesson.completionRule === "submission"
                      ? "submit a project response"
                      : "learner marks complete"}
                </span>
                <button className="button button-dark" disabled>
                  Preview only
                </button>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <h3 className="serif">Your lessons will live here.</h3>
              <p>Switch back to editing and begin with a module.</p>
            </div>
          )}
        </article>
      </div>
      {document.resources.length > 0 && (
        <section className="teacher-preview-resources">
          <h3 className="serif">Takeaways & resources</h3>
          {document.resources.map(resource => (
            <div key={resource.id}>
              <strong>{resource.title}</strong>
              <p>{resource.description}</p>
              <span className="teacher-small">
                {resource.requiredLessonId
                  ? `Unlocks after: ${lessons.find(item => item.id === resource.requiredLessonId)?.title || "a lesson"}`
                  : "Available after enrollment"}
                {resource.fileName ? ` · ${resource.fileName}` : ""}
              </span>
              <span className="teacher-small">
                Download access is simulated here; learners use the authorized
                resource endpoint.
              </span>
            </div>
          ))}
        </section>
      )}
    </section>
  );
}
