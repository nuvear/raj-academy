import { Link, useLocation } from "wouter";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Download,
  FileText,
  Play,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { allLessons, completionPercent } from "@shared/learning";
import { LearningShell, KindIcon } from "@/components/learning/LearningShell";
import { useCourse, DEFAULT_SLUG } from "./useCourse";
import { CourseState, ResourceDownload } from "./shared";

export default function CourseOverview({
  slug = DEFAULT_SLUG,
}: {
  slug?: string;
}) {
  const { course, auth, progress, state } = useCourse(slug);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const enroll = trpc.learning.enroll.useMutation({
    onSuccess: () => utils.learning.progress.invalidate(),
  });
  if (!course.data) return <CourseState query={course} />;
  const view = course.data,
    doc = view.document,
    lessons = allLessons(doc);
  const next =
    lessons.find(lesson => lesson.id === state.lastLessonId) ??
    lessons.find(lesson => !state.completedLessonIds.includes(lesson.id)) ??
    lessons[0];
  const pct = completionPercent(doc, state.completedLessonIds);
  async function begin() {
    if (!auth.user) {
      navigate("/signup");
      return;
    }
    try {
      if (!state.enrolled) await enroll.mutateAsync({ courseId: view.id });
      if (next) navigate(`/courses/${slug}/lessons/${next.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't start the course. Try again."
      );
    }
  }
  return (
    <LearningShell course={view} progress={state} section="overview">
      <div className="overview-page">
        <div className="course-kicker">
          <span className="eyebrow">The art of better decisions</span>
          <span className="edition">COURSE 01 / RAJ ACADEMY</span>
        </div>
        <div className="overview-intro">
          <div className="intro-copy">
            <h1 className="display-title">{doc.title}</h1>
            <p className="intro-description">{doc.subtitle}</p>
            <div className="course-facts">
              <span>
                <BookOpen size={15} /> {doc.modules.length} modules
              </span>
              <span>
                <Clock3 size={15} /> {doc.estimatedHours} hours
              </span>
              <span>
                <Sparkles size={15} /> {doc.level}
              </span>
            </div>
            <div className="intro-actions">
              <button
                className="button button-dark"
                onClick={begin}
                disabled={
                  enroll.isPending ||
                  auth.loading ||
                  (auth.user && progress.isLoading) ||
                  !next
                }
              >
                {enroll.isPending
                  ? "Starting…"
                  : state.enrolled
                    ? "Continue learning"
                    : "Begin your course"}
                <ArrowRight size={17} />
              </button>
              <a href="#curriculum" className="text-link">
                Explore the syllabus <ArrowDown size={15} />
              </a>
            </div>
            {progress.error && (
              <p className="inline-error">
                Your progress could not be loaded.{" "}
                <button onClick={() => progress.refetch()}>Retry</button>
              </p>
            )}
          </div>
          <div
            className="decision-art"
            aria-label="Decision learning cycle: expand, contract, act"
          >
            <div className="art-caption">
              A NEW WAY
              <br />
              TO THINK.
            </div>
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-core">
              <span>
                Human
                <br />
                <em>judgment.</em>
              </span>
            </div>
            <div className="art-dot dot-one" />
            <div className="art-dot dot-two" />
            <div className="art-dot dot-three" />
            <span className="art-label label-expand">01 / EXPAND</span>
            <span className="art-label label-contract">02 / CONTRACT</span>
            <span className="art-label label-act">03 / ACT</span>
            <div className="art-note">
              Data informs.
              <br />
              You decide.
            </div>
          </div>
        </div>
        <div className="overview-divider">
          <span>{doc.instructor}</span>
          <span>
            {doc.demo
              ? "Original demonstration course"
              : "A course built for thoughtful action"}
          </span>
        </div>
        {doc.demo && (
          <p className="demo-note">
            <span className="status-dot" /> Demo learning content. The interface
            follows your reference; full teaching media can be added in the
            teacher workspace.
          </p>
        )}
        {state.enrolled && (
          <div className="enrollment-strip">
            <div>
              <span className="eyebrow">Your progress</span>
              <strong>
                {pct === 100
                  ? "A complete course. A new way of thinking."
                  : "Your next chapter is waiting."}
              </strong>
            </div>
            <div className="strip-progress">
              <span>{pct}% complete</span>
              <div className="progress-track">
                <i style={{ width: `${pct}%` }} />
              </div>
            </div>
            <button className="text-link" onClick={begin}>
              Pick up where you left off <ArrowRight size={17} />
            </button>
          </div>
        )}
        <section className="course-story">
          <div className="section-label">
            <span className="eyebrow">WHY THIS COURSE</span>
            <h2>
              Less second-guessing.
              <br />
              <em>More clarity.</em>
            </h2>
          </div>
          <div className="story-prose">
            <p>{doc.description}</p>
            <p>
              Work on one real decision, not a hypothetical one. Bring together
              people, evidence, and AI—while keeping your own judgment at the
              center.
            </p>
            <div className="learning-outcomes">
              <span>
                <Check size={17} /> Ask better questions
              </span>
              <span>
                <Check size={17} /> Challenge your assumptions
              </span>
              <span>
                <Check size={17} /> Build your Decision OS
              </span>
            </div>
          </div>
        </section>
        <section className="curriculum" id="curriculum">
          <div className="section-title-row">
            <div>
              <span className="eyebrow">THE LEARNING PATH</span>
              <h2>
                {doc.modules.length}{" "}
                {doc.modules.length === 1 ? "chapter" : "chapters"}.
                <br />
                <em>One better way forward.</em>
              </h2>
            </div>
            <span className="course-count">
              {lessons.length} lessons / at your pace
            </span>
          </div>
          <div className="curriculum-list">
            {doc.modules.map((mod, index) => (
              <div key={mod.id} className="curriculum-module">
                <button
                  className="curriculum-toggle"
                  onClick={() =>
                    setExpanded(expanded === mod.id ? null : mod.id)
                  }
                  aria-expanded={expanded === mod.id}
                >
                  <span className="curriculum-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <strong>{mod.title}</strong>
                    <small>
                      {mod.lessons.length} lessons ·{" "}
                      {mod.lessons.reduce(
                        (sum, lesson) => sum + lesson.minutes,
                        0
                      )}{" "}
                      min
                    </small>
                  </span>
                  <span className="module-state">
                    {mod.lessons.every(lesson =>
                      state.completedLessonIds.includes(lesson.id)
                    )
                      ? "Complete"
                      : "Explore module"}
                  </span>
                  <ChevronDown
                    size={18}
                    className={expanded === mod.id ? "rotated" : ""}
                  />
                </button>
                {expanded === mod.id && (
                  <div className="curriculum-details">
                    <p>{mod.description}</p>
                    {mod.lessons.map(lesson => (
                      <Link
                        key={lesson.id}
                        href={`/courses/${slug}/lessons/${lesson.id}`}
                        className="curriculum-lesson"
                      >
                        <KindIcon kind={lesson.kind} />
                        <span>{lesson.title}</span>
                        <small>{lesson.minutes} min</small>
                        <ArrowUpRight size={15} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
        <section className="resource-feature">
          <span className="download-illustration">
            <FileText size={39} strokeWidth={1.2} />
            <Download size={20} />
          </span>
          <div>
            <span className="eyebrow">YOUR COMPANION FOR THE COURSE</span>
            <h3>A place to put your thinking.</h3>
            <p>
              Keep your course guide and workbook close. Good decisions start
              with a little space to reflect.
            </p>
          </div>
          {doc.resources[0] && (
            <ResourceDownload
              courseId={view.id}
              resource={doc.resources[0]}
              enrolled={state.enrolled}
              completedIds={state.completedLessonIds}
            />
          )}
        </section>
        <div className="closing-note">
          <span className="eyebrow">YOUR NEXT DECISION STARTS HERE</span>
          <h2>
            Make room for
            <br />
            <em>a better answer.</em>
          </h2>
          <button
            className="button button-primary"
            onClick={begin}
            disabled={enroll.isPending || auth.loading || !!progress.error}
          >
            Start learning <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
    </LearningShell>
  );
}
