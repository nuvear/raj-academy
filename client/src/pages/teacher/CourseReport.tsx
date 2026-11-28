import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Users, MessageSquare, RefreshCw } from "lucide-react";
import { trpc } from "@/lib/trpc";
import {
  TeacherAccess,
  TeacherLoading,
  TeacherError,
  useTeacherAccess,
} from "@/components/teacher/TeacherAccess";
import SubmissionReview from "@/components/teacher/SubmissionReview";

export default function CourseReport({ id }: { id: string }) {
  const access = useTeacherAccess();
  const courseId = Number(id);
  const validId = Number.isSafeInteger(courseId) && courseId > 0;
  const enabled = access.allowed && validId;
  const course = trpc.teacher.get.useQuery(
    { id: courseId },
    { enabled, retry: false }
  );
  const report = trpc.teacher.report.useQuery(
    { id: courseId },
    { enabled, retry: false }
  );
  const submissions = trpc.teacher.submissions.useQuery(
    { id: courseId },
    { enabled, retry: false }
  );
  const [tab, setTab] = useState<"progress" | "submissions">("progress");
  const [filter, setFilter] = useState<"all" | "submitted" | "reviewed">(
    "submitted"
  );
  const reviewable =
    submissions.data?.filter(submission => submission.status !== "draft") ?? [];
  const awaitingCount = reviewable.filter(
    submission => submission.status === "submitted"
  ).length;
  const visibleSubmissions = reviewable.filter(
    submission => filter === "all" || submission.status === filter
  );
  const completedCount =
    report.data?.learners.filter(
      learner =>
        learner.totalLessons > 0 &&
        learner.completedCount === learner.totalLessons
    ).length ?? 0;
  const refresh = () => {
    void course.refetch();
    void report.refetch();
    void submissions.refetch();
  };
  return (
    <TeacherAccess access={access}>
      <div className="teacher-workspace">
        <Link
          href={validId ? `/teacher/courses/${courseId}` : "/teacher"}
          className="teacher-text-link"
        >
          <ArrowLeft size={16} />
          {validId ? "Back to the course" : "Teaching desk"}
        </Link>
        {!validId ? (
          <TeacherError error={new Error("This course ID is not valid.")} />
        ) : (
          <>
            <header className="teacher-heading">
              <div>
                <span className="eyebrow">The learning in motion</span>
                <h1 className="serif page-heading">Progress & practice.</h1>
                <p>
                  {course.data?.document.title || "Course report"} — see the
                  thinking take shape.
                </p>
              </div>
              <button
                className="button button-secondary"
                disabled={report.isFetching || submissions.isFetching}
                onClick={refresh}
              >
                <RefreshCw size={16} />
                Refresh report
              </button>
            </header>
            {course.error && (
              <TeacherError
                error={course.error}
                retry={() => void course.refetch()}
              />
            )}
            <div className="teacher-summary-strip">
              <div>
                <strong>{report.data?.totalEnrollments ?? "—"}</strong>
                <span>Enrolled learners</span>
              </div>
              <div>
                <strong>{report.data ? completedCount : "—"}</strong>
                <span>Completed the course</span>
              </div>
              <div>
                <strong>{submissions.data ? awaitingCount : "—"}</strong>
                <span>Responses awaiting feedback</span>
              </div>
            </div>
            <div
              className="teacher-report-tabs"
              role="tablist"
              aria-label="Course reports"
            >
              <button
                role="tab"
                aria-selected={tab === "progress"}
                aria-controls="progress-panel"
                id="progress-tab"
                onClick={() => setTab("progress")}
              >
                <Users size={17} />
                Learner progress
              </button>
              <button
                role="tab"
                aria-selected={tab === "submissions"}
                aria-controls="submissions-panel"
                id="submissions-tab"
                onClick={() => setTab("submissions")}
              >
                <MessageSquare size={17} />
                Project responses{" "}
                {awaitingCount > 0 && (
                  <span className="teacher-tab-count">{awaitingCount}</span>
                )}
              </button>
            </div>
            {tab === "progress" ? (
              <section
                id="progress-panel"
                role="tabpanel"
                aria-labelledby="progress-tab"
              >
                {report.isLoading ? (
                  <TeacherLoading message="Reading the latest learner progress…" />
                ) : report.error ? (
                  <TeacherError
                    error={report.error}
                    retry={() => void report.refetch()}
                  />
                ) : !report.data?.learners.length ? (
                  <div className="empty-state teacher-empty">
                    <Users size={32} strokeWidth={1.3} />
                    <h2 className="serif">Give the journey time to begin.</h2>
                    <p>
                      When learners enroll, their completed lessons and course
                      progress will appear here. Publish a considered course,
                      then invite them in.
                    </p>
                    <Link
                      className="button button-secondary"
                      href={`/teacher/courses/${courseId}`}
                    >
                      Return to authoring
                    </Link>
                  </div>
                ) : (
                  <>
                    <p className="teacher-table-note">
                      Completion is measured against the current published
                      lesson IDs, not your unpublished edits.
                    </p>
                    <div className="teacher-table-wrap">
                      <table className="teacher-table">
                        <caption className="sr-only">
                          Learner enrollment and course completion
                        </caption>
                        <thead>
                          <tr>
                            <th scope="col">Learner</th>
                            <th scope="col">Lessons completed</th>
                            <th scope="col">Course progress</th>
                            <th scope="col">Last lesson</th>
                          </tr>
                        </thead>
                        <tbody>
                          {report.data.learners.map(learner => (
                            <tr key={learner.userId}>
                              <th scope="row">
                                <strong>{learner.name || "Learner"}</strong>
                                <span className="teacher-small">
                                  {learner.email || "No email available"}
                                </span>
                              </th>
                              <td>
                                {learner.completedCount} /{" "}
                                {learner.totalLessons}
                              </td>
                              <td>
                                <div className="teacher-progress-cell">
                                  <progress
                                    max={100}
                                    value={learner.percent}
                                    aria-label={`${learner.name || "Learner"} course completion`}
                                  />
                                  <span>{learner.percent}%</span>
                                </div>
                              </td>
                              <td>
                                <span className="teacher-small teacher-last-lesson">
                                  {learner.lastLessonId
                                    ? course.data?.document.modules
                                        .flatMap(module => module.lessons)
                                        .find(
                                          lesson =>
                                            lesson.id === learner.lastLessonId
                                        )?.title ||
                                      `Lesson ${learner.lastLessonId}`
                                    : "Not started"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            ) : (
              <section
                id="submissions-panel"
                role="tabpanel"
                aria-labelledby="submissions-tab"
              >
                <div className="teacher-section-title">
                  <h2>Thoughtful feedback moves learning forward.</h2>
                  <label className="teacher-filter">
                    Show
                    <select
                      value={filter}
                      onChange={event =>
                        setFilter(event.target.value as typeof filter)
                      }
                    >
                      <option value="submitted">Awaiting feedback</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="all">All submitted responses</option>
                    </select>
                  </label>
                </div>
                {submissions.isLoading ? (
                  <TeacherLoading message="Gathering project responses…" />
                ) : submissions.error ? (
                  <TeacherError
                    error={submissions.error}
                    retry={() => void submissions.refetch()}
                  />
                ) : !visibleSubmissions.length ? (
                  <div className="empty-state teacher-empty">
                    <MessageSquare size={32} strokeWidth={1.3} />
                    <h2 className="serif">
                      {filter === "submitted"
                        ? "No responses waiting on your desk."
                        : "The practice is still ahead."}
                    </h2>
                    <p>
                      {filter === "submitted"
                        ? "As learners submit their projects, you’ll find them here. A few considered words can make their next step clearer."
                        : "No submitted responses match this view. Learner drafts are private until they choose to submit."}
                    </p>
                    {filter !== "all" && (
                      <button
                        className="button button-secondary"
                        onClick={() => setFilter("all")}
                      >
                        View all submitted responses
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="teacher-submission-stack">
                    {visibleSubmissions.map(submission => (
                      <SubmissionReview
                        key={submission.id}
                        submission={submission}
                        courseId={courseId}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </TeacherAccess>
  );
}
