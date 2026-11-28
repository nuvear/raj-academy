import { Link } from "wouter";
import { ArrowRight, FileText, LockKeyhole, Shield } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { allLessons, resourceUnlocked } from "@shared/learning";
import { LearningShell } from "@/components/learning/LearningShell";
import { useCourse } from "./useCourse";
import { CourseState, ResourceDownload, SignInPrompt } from "./shared";

export function ToolkitPage() {
  const { auth, course, state, progress } = useCourse();
  if (!course.data) return <CourseState query={course} />;
  const view = course.data;
  return (
    <LearningShell course={view} progress={state} section="toolkit">
      <div className="workspace-page">
        <span className="eyebrow">TOOLS FOR THOUGHTFUL ACTION</span>
        <h1 className="display-title">
          Your thinking,
          <br />
          <em>with a toolkit.</em>
        </h1>
        <p className="page-lead">
          Practical resources to take the lessons beyond the screen. Unlock them
          as your thinking develops.
        </p>
        {!auth.user && <SignInPrompt title="Your toolkit grows with you." />}
        {progress.error && (
          <p className="error-state">
            Progress unavailable.{" "}
            <button onClick={() => progress.refetch()}>Retry</button>
          </p>
        )}
        <div className="toolkit-list">
          {view.document.resources.map((resource, index) => {
            const unlocked =
              state.enrolled &&
              resourceUnlocked(resource, state.completedLessonIds);
            const gate = allLessons(view.document).find(
              lesson => lesson.id === resource.requiredLessonId
            );
            return (
              <section
                className={`toolkit-card ${unlocked ? "unlocked" : "locked"}`}
                key={resource.id}
              >
                <div className="toolkit-symbol">
                  {unlocked ? (
                    <FileText size={33} strokeWidth={1.25} />
                  ) : (
                    <LockKeyhole size={27} strokeWidth={1.5} />
                  )}
                </div>
                <div className="toolkit-content">
                  <span className="eyebrow">
                    RESOURCE {String(index + 1).padStart(2, "0")} /{" "}
                    {unlocked
                      ? "READY FOR YOU"
                      : gate
                        ? "COMPLETE TO UNLOCK"
                        : "COURSE COMPANION"}
                  </span>
                  <h2>{resource.title}</h2>
                  <p>{resource.description}</p>
                  {gate && !unlocked && (
                    <Link
                      className="text-link"
                      href={`/courses/${view.slug}/lessons/${gate.id}`}
                    >
                      Complete “{gate.title}” <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
                <ResourceDownload
                  courseId={view.id}
                  resource={resource}
                  enrolled={state.enrolled}
                  completedIds={state.completedLessonIds}
                />
              </section>
            );
          })}
        </div>
        {!view.document.resources.length && (
          <div className="empty-state">
            <h2>A little space for future tools.</h2>
            <p>Your teacher hasn't added resources yet.</p>
          </div>
        )}
      </div>
    </LearningShell>
  );
}
export function ProjectsPage() {
  const { auth, course, state } = useCourse();
  const projects = trpc.learning.projects.useQuery(
    { courseId: course.data?.id ?? 0 },
    { enabled: !!auth.user && !!course.data && state.enrolled }
  );
  if (!course.data) return <CourseState query={course} />;
  const view = course.data;
  const activities = allLessons(view.document).filter(
    lesson => lesson.kind === "project" || lesson.kind === "prompt"
  );
  async function exportProject() {
    const text =
      `# My Decision OS\n\nRaj Academy · ${view.document.title}\n\n` +
      activities
        .map(lesson => {
          const response = projects.data?.find(
            item => item.lessonId === lesson.id
          );
          return `## ${lesson.title}\n\n${response?.response ?? "Not started"}\n\n${response?.feedback ? `Teacher feedback: ${response.feedback}\n\n` : ""}`;
        })
        .join("\n");
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/markdown" })
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "my-decision-os.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }
  return (
    <LearningShell course={view} progress={state} section="projects">
      <div className="workspace-page">
        <span className="eyebrow">YOUR DECISION OS</span>
        <div className="section-title-row">
          <h1 className="display-title">
            One decision.
            <br />
            <em>Your own direction.</em>
          </h1>
          {auth.user && projects.data && (
            <button className="button button-secondary" onClick={exportProject}>
              Export reflections
            </button>
          )}
        </div>
        <p className="page-lead">
          A living record of what you've learned, questioned, and decided. Build
          it one reflection at a time.
        </p>
        {!auth.user ? (
          <SignInPrompt title="Keep a record of your thinking." />
        ) : !state.enrolled ? (
          <div className="panel">
            <h2>Start with the course.</h2>
            <p>Enroll before you begin your Decision OS.</p>
            <Link className="button button-dark" href={`/courses/${view.slug}`}>
              Explore your course <ArrowRight size={16} />
            </Link>
          </div>
        ) : projects.error ? (
          <div className="error-state">
            <h2>We couldn't load your reflections.</h2>
            <button
              className="button button-dark"
              onClick={() => projects.refetch()}
            >
              Try again
            </button>
          </div>
        ) : projects.isLoading ? (
          <p>Loading your private reflections…</p>
        ) : (
          <div className="project-list">
            {activities.map((lesson, index) => {
              const saved = projects.data?.find(
                item => item.lessonId === lesson.id
              );
              return (
                <section key={lesson.id} className="project-card">
                  <div className="project-number">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <span className="eyebrow">
                      {lesson.kind === "prompt"
                        ? "AI REFLECTION"
                        : "CAPSTONE ENTRY"}
                    </span>
                    <h2>{lesson.title}</h2>
                    <p className="project-excerpt">
                      {saved?.response || lesson.description}
                    </p>
                    {saved?.feedback && (
                      <div className="feedback-card">
                        <span className="eyebrow">TEACHER FEEDBACK</span>
                        <p>{saved.feedback}</p>
                      </div>
                    )}
                    <Link
                      href={`/courses/${view.slug}/lessons/${lesson.id}`}
                      className="text-link"
                    >
                      {saved ? "Revisit your reflection" : "Begin reflection"}{" "}
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                  <span
                    className={`pill ${saved?.status === "reviewed" ? "pill-lime" : ""}`}
                  >
                    {saved?.status ?? "Not started"}
                  </span>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </LearningShell>
  );
}
export function CatalogPage() {
  const catalog = trpc.learning.catalog.useQuery();
  return (
    <LearningShell section="overview">
      <div className="workspace-page">
        <span className="eyebrow">RAJ ACADEMY LIBRARY</span>
        <h1 className="display-title">
          A little curiosity.
          <br />
          <em>A lot of possibility.</em>
        </h1>
        <p className="page-lead">
          Thoughtful courses for the decisions, questions, and possibilities
          ahead.
        </p>
        {catalog.isLoading ? (
          <p>Preparing the learning library…</p>
        ) : catalog.error ? (
          <div className="error-state">
            <p>Courses couldn't be loaded.</p>
            <button
              onClick={() => catalog.refetch()}
              className="button button-secondary"
            >
              Try again
            </button>
          </div>
        ) : !catalog.data?.length ? (
          <div className="empty-state">
            <h2>New learning is on its way.</h2>
            <p>No courses have been published yet.</p>
          </div>
        ) : (
          catalog.data.map((course, index) => (
            <Link
              href={`/courses/${course.slug}`}
              className="catalog-course"
              key={course.id}
            >
              <span className="catalog-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <span className="eyebrow">
                  {course.document.level} / {course.document.modules.length}{" "}
                  MODULES
                </span>
                <h2>{course.document.title}</h2>
                <p>{course.document.subtitle}</p>
                {course.document.demo && (
                  <small>Original demonstration course</small>
                )}
              </div>
              <ArrowRight size={28} />
            </Link>
          ))
        )}
      </div>
    </LearningShell>
  );
}
