import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCheck,
  Clock3,
  Copy,
  LockKeyhole,
  Play,
  Volume2,
} from "lucide-react";
import { Streamdown } from "streamdown";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { allLessons, type Lesson } from "@shared/learning";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  learnerDraftKey,
  readLearnerDraft,
  keepLearnerDraft,
  discardLearnerDraft,
} from "@/lib/learnerDrafts";
import { LearningShell } from "@/components/learning/LearningShell";
import NotFound from "@/pages/NotFound";
import { useCourse } from "./useCourse";
import { CourseState, ResourceDownload, SignInPrompt } from "./shared";

export default function LessonPage({
  slug,
  lessonId,
}: {
  slug: string;
  lessonId: string;
}) {
  const { auth, course, progress, state } = useCourse(slug);
  const utils = trpc.useUtils();
  const [mediaPercent, setMediaPercent] = useState(0);
  const [speed, setSpeed] = useState("1");
  const [mediaError, setMediaError] = useState(false);
  const mediaRef = useRef<HTMLMediaElement | null>(null);
  const resume = trpc.learning.resume.useMutation();
  const enroll = trpc.learning.enroll.useMutation({
    onSuccess: () => utils.learning.progress.invalidate(),
  });
  const complete = trpc.learning.complete.useMutation({
    onSuccess: () => {
      utils.learning.progress.invalidate();
      toast.success("Lesson complete. Keep your thinking moving.");
    },
  });
  useEffect(() => {
    setMediaPercent(0);
    setSpeed("1");
    setMediaError(false);
    window.scrollTo({ top: 0 });
  }, [lessonId]);
  useEffect(() => {
    if (
      auth.user &&
      course.data &&
      state.enrolled &&
      allLessons(course.data.document).some(item => item.id === lessonId)
    )
      resume.mutate({ courseId: course.data.id, lessonId });
  }, [auth.user?.id, course.data?.id, state.enrolled, lessonId]);
  if (!course.data) return <CourseState query={course} />;
  const view = course.data,
    doc = view.document,
    lessons = allLessons(doc),
    index = lessons.findIndex(item => item.id === lessonId),
    lesson = lessons[index];
  if (!lesson) return <NotFound />;
  const mod = doc.modules.find(item =>
    item.lessons.some(item => item.id === lessonId)
  )!;
  const moduleIndex = doc.modules.indexOf(mod),
    moduleLessonIndex = mod.lessons.findIndex(item => item.id === lessonId);
  const done = state.completedLessonIds.includes(lessonId);
  const base = `/courses/${slug}/lessons/`;
  const requiresMedia = lesson.completionRule === "media";
  const requiresSubmission = lesson.completionRule === "submission";
  async function markComplete() {
    try {
      await complete.mutateAsync({ courseId: view.id, lessonId, mediaPercent });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Your progress couldn't be saved. Try again."
      );
    }
  }
  function updateMedia() {
    const media = mediaRef.current;
    if (media && media.duration)
      setMediaPercent(
        Math.min(100, (media.currentTime / media.duration) * 100)
      );
  }
  return (
    <LearningShell course={view} progress={state} lessonId={lessonId}>
      <article className="lesson-page">
        <div className="lesson-kicker">
          <span className="eyebrow">
            MODULE {moduleIndex + 1} / LESSON {moduleLessonIndex + 1}
          </span>
          <span className="lesson-type">
            <Clock3 size={14} /> {lesson.minutes} min ·{" "}
            {lesson.kind === "prompt" ? "AI activity" : lesson.kind}
          </span>
        </div>
        <h1 className="lesson-title">{lesson.title}</h1>
        <p className="lesson-description">{lesson.description}</p>
        {doc.demo && (
          <span className="lesson-demo-label">
            Original demonstration lesson
          </span>
        )}
        {(lesson.kind === "video" || lesson.kind === "audio") &&
          (lesson.mediaUrl ? (
            <div
              className={`media-player ${lesson.kind === "audio" ? "audio-player" : ""}`}
            >
              {lesson.kind === "audio" && (
                <div className="audio-label">
                  <Volume2 size={24} />
                  <span>Listen, reflect, take your time.</span>
                </div>
              )}
              {lesson.kind === "video" ? (
                <video
                  ref={element => {
                    mediaRef.current = element;
                  }}
                  controls
                  playsInline
                  preload="metadata"
                  src={lesson.mediaUrl}
                  poster={lesson.posterUrl}
                  onTimeUpdate={updateMedia}
                  onEnded={() => setMediaPercent(100)}
                  onError={() => setMediaError(true)}
                  onLoadedMetadata={() => setMediaError(false)}
                />
              ) : (
                <audio
                  ref={element => {
                    mediaRef.current = element;
                  }}
                  controls
                  preload="metadata"
                  src={lesson.mediaUrl}
                  onTimeUpdate={updateMedia}
                  onEnded={() => setMediaPercent(100)}
                  onError={() => setMediaError(true)}
                  onLoadedMetadata={() => setMediaError(false)}
                />
              )}
              {mediaError && (
                <div className="error-state" role="alert">
                  <p>
                    This recording couldn't be loaded. Check your connection or
                    ask your teacher to replace the file.
                  </p>
                  <button
                    className="button button-secondary"
                    onClick={() => {
                      setMediaError(false);
                      mediaRef.current?.load();
                    }}
                  >
                    Retry media
                  </button>
                </div>
              )}
              <div className="media-toolbar">
                <span>
                  {requiresMedia
                    ? "Watch or listen to at least 90% to complete"
                    : "Complete when you're ready"}
                </span>
                <label>
                  Playback speed{" "}
                  <select
                    value={speed}
                    onChange={event => {
                      setSpeed(event.target.value);
                      if (mediaRef.current)
                        mediaRef.current.playbackRate = Number(
                          event.target.value
                        );
                    }}
                  >
                    {[0.75, 1, 1.25, 1.5, 2].map(value => (
                      <option value={value} key={value}>
                        {value}×
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          ) : (
            <div className="media-unavailable panel">
              <Play size={28} />
              <h3>Teaching media has not been attached.</h3>
              <p>
                Your teacher can add a recording to this lesson. This screen
                recording was a design reference, not the full teaching video.
              </p>
            </div>
          ))}
        <div className="lesson-body prose">
          <Streamdown>{lesson.content}</Streamdown>
        </div>
        {lesson.prompt && <PromptCard prompt={lesson.prompt} />}
        {(lesson.kind === "prompt" || lesson.kind === "project") &&
          (auth.user && state.enrolled ? (
            <ProjectEditor courseId={view.id} lesson={lesson} />
          ) : (
            <SignInPrompt title="Put your thinking into practice." />
          ))}
        {doc.resources.filter(
          resource => resource.requiredLessonId === lessonId
        ).length > 0 && (
          <section className="lesson-resources">
            <span className="eyebrow">TAKE IT INTO THE REAL WORLD</span>
            {doc.resources
              .filter(resource => resource.requiredLessonId === lessonId)
              .map(resource => (
                <div
                  className={`toolkit-mini ${done ? "unlocked" : ""}`}
                  key={resource.id}
                >
                  <div>
                    <h3>{resource.title}</h3>
                    <p>{resource.description}</p>
                  </div>
                  <ResourceDownload
                    courseId={view.id}
                    resource={resource}
                    enrolled={state.enrolled}
                    completedIds={state.completedLessonIds}
                  />
                </div>
              ))}
          </section>
        )}
        <div className="lesson-finish">
          {!auth.user ? (
            <SignInPrompt />
          ) : progress.error ? (
            <div className="error-state">
              <p>Your progress couldn't be loaded.</p>
              <button
                className="button button-secondary"
                onClick={() => progress.refetch()}
              >
                Retry
              </button>
            </div>
          ) : !state.enrolled ? (
            <div className="panel">
              <h3>Make this course yours.</h3>
              <p>Enroll to save each step and unlock your toolkit.</p>
              <button
                className="button button-dark"
                disabled={enroll.isPending}
                onClick={async () => {
                  try {
                    await enroll.mutateAsync({ courseId: view.id });
                  } catch (error) {
                    toast.error(String(error));
                  }
                }}
              >
                Enroll in course <ArrowRight size={16} />
              </button>
            </div>
          ) : done ? (
            <div className="lesson-complete">
              <CheckCheck size={20} />
              <span>You have completed Lesson {moduleLessonIndex + 1}</span>
            </div>
          ) : requiresSubmission ? (
            <p className="completion-help">
              <LockKeyhole size={16} /> Submit your reflection above to complete
              this lesson.
            </p>
          ) : (
            <button
              className="button button-primary complete-button"
              disabled={
                complete.isPending || (requiresMedia && mediaPercent < 90)
              }
              onClick={markComplete}
            >
              <Check size={18} />{" "}
              {complete.isPending
                ? "Saving your progress…"
                : requiresMedia && mediaPercent < 90
                  ? "Finish the media to complete"
                  : "Mark lesson complete"}
            </button>
          )}
        </div>
        <nav className="lesson-pagination" aria-label="Lesson navigation">
          {index > 0 ? (
            <Link href={base + lessons[index - 1].id}>
              <ArrowLeft size={16} />
              <span>
                <small>Previous lesson</small>
                {lessons[index - 1].title}
              </span>
            </Link>
          ) : (
            <Link href={`/courses/${slug}`}>
              <ArrowLeft size={16} /> Course overview
            </Link>
          )}
          <span className="pagination-count">
            {index + 1} / {lessons.length}
          </span>
          {index < lessons.length - 1 ? (
            <Link href={base + lessons[index + 1].id}>
              <span>
                <small>Next lesson</small>
                {lessons[index + 1].title}
              </span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link href={`/projects?course=${encodeURIComponent(view.slug)}`}>
              <span>See your Decision OS</span>
              <ArrowRight size={16} />
            </Link>
          )}
        </nav>
      </article>
    </LearningShell>
  );
}
export function PromptCard({ prompt }: { prompt: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success("Prompt copied. Use it with your preferred AI assistant.");
    } catch {
      toast.error("Copy unavailable. Select and copy the prompt text instead.");
    }
  }
  return (
    <section className="prompt-card">
      <div className="prompt-heading">
        <span className="eyebrow">TRY IT WITH AI</span>
        <button className="text-link" onClick={copy}>
          <Copy size={15} /> Copy prompt
        </button>
      </div>
      <h3>A thought partner, not a decision-maker.</h3>
      <p className="prompt-text">{prompt}</p>
      <small>
        Use this prompt in your preferred AI tool. Don't include confidential or
        personal information. Raj Academy does not send this activity to an AI
        service.
      </small>
    </section>
  );
}
export function ProjectEditor({
  courseId,
  lesson,
}: {
  courseId: number;
  lesson: Lesson;
}) {
  const utils = trpc.useUtils();
  const { user } = useAuth();
  const ownerId = user?.id ?? 0;
  const draftKey = learnerDraftKey(ownerId, courseId, lesson.id);
  const projects = trpc.learning.projects.useQuery({ courseId });
  const existing = projects.data?.find(item => item.lessonId === lesson.id);
  const [response, setResponse] = useState(
    () => readLearnerDraft(draftKey) ?? ""
  );
  const [dirty, setDirty] = useState(
    () => readLearnerDraft(draftKey) !== undefined
  );
  const activeDraftKey = useRef(draftKey);
  const save = trpc.learning.saveProject.useMutation({
    onSuccess: async saved => {
      const savedKey = learnerDraftKey(ownerId, saved.courseId, saved.lessonId);
      discardLearnerDraft(savedKey);
      if (utils.auth.me.getData()?.id !== ownerId) return;
      utils.learning.projects.setData({ courseId }, previous => [
        ...(previous ?? []).filter(item => item.lessonId !== saved.lessonId),
        saved,
      ]);
      if (activeDraftKey.current === savedKey) setDirty(false);
      await utils.learning.projects.invalidate();
      await utils.learning.progress.invalidate();
    },
  });
  useEffect(() => {
    if (activeDraftKey.current !== draftKey) {
      activeDraftKey.current = draftKey;
      const local = readLearnerDraft(draftKey);
      setResponse(local ?? existing?.response ?? "");
      setDirty(local !== undefined);
    } else if (!dirty) setResponse(existing?.response ?? "");
  }, [draftKey, existing?.id, existing?.updatedAt, dirty]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function persist(submit: boolean) {
    try {
      await save.mutateAsync({
        courseId,
        lessonId: lesson.id,
        response,
        submit,
      });
      toast.success(
        submit
          ? "Reflection submitted. Your progress is saved."
          : "Draft saved."
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't save. Your text is still here."
      );
    }
  }
  return (
    <section className="project-editor">
      <div className="section-title-row">
        <div>
          <span className="eyebrow">YOUR DECISION OS</span>
          <h3>Capture your thinking.</h3>
        </div>
        <span
          className={`pill ${existing?.status === "reviewed" ? "pill-lime" : ""}`}
        >
          {dirty ? "Unsaved changes" : (existing?.status ?? "Not started")}
        </span>
      </div>
      <p>
        Make it specific to your own decision. Your response is private to you
        and the teachers of this course.
      </p>
      {dirty && (
        <p className="form-help">
          Unsaved text is retained while navigating in this tab. Save it to keep
          it across sessions; signing out clears unsaved drafts.{" "}
          <button
            className="text-link"
            disabled={save.isPending}
            onClick={() => {
              if (
                window.confirm(
                  "Discard this unsaved reflection and restore the last saved response?"
                )
              ) {
                discardLearnerDraft(draftKey);
                setResponse(existing?.response ?? "");
                setDirty(false);
              }
            }}
          >
            Discard unsaved changes
          </button>
        </p>
      )}
      {projects.error ? (
        <div className="inline-error">
          Your saved response couldn't be loaded.{" "}
          <button onClick={() => projects.refetch()}>Retry</button>
        </div>
      ) : (
        <>
          <label className="field">
            <span>Your reflection</span>
            <textarea
              rows={8}
              value={response}
              maxLength={20000}
              onChange={event => {
                setResponse(event.target.value);
                keepLearnerDraft(draftKey, event.target.value);
                setDirty(true);
              }}
              placeholder="What is the decision? What do you know, and what do you still need to learn?"
              disabled={projects.isLoading || save.isPending}
            />
            <small>
              {response.length.toLocaleString()} / 20,000 characters
            </small>
          </label>
          <div className="editor-actions">
            <button
              className="button button-secondary"
              disabled={
                save.isPending || !response.trim() || projects.isLoading
              }
              onClick={() => persist(false)}
            >
              Save draft
            </button>
            <button
              className="button button-dark"
              disabled={
                save.isPending || !response.trim() || projects.isLoading
              }
              onClick={() => persist(true)}
            >
              {save.isPending ? "Saving…" : "Submit reflection"}
              <ArrowRight size={16} />
            </button>
          </div>
          {existing?.feedback && (
            <div className="feedback-card">
              <span className="eyebrow">TEACHER FEEDBACK</span>
              <p>{existing.feedback}</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
