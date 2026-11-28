import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { ArrowUpRight, BookOpen, Plus } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { allLessons } from "@shared/learning";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  TeacherAccess,
  TeacherError,
  TeacherLoading,
  useTeacherAccess,
} from "@/components/teacher/TeacherAccess";
import { TextField } from "@/components/teacher/EditorPrimitives";

export default function TeacherDashboard() {
  const access = useTeacherAccess();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const courses = trpc.teacher.list.useQuery(undefined, {
    enabled: access.allowed,
    retry: false,
  });
  const create = trpc.teacher.create.useMutation();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const publishedCount =
    courses.data?.filter(course => course.status === "published").length ?? 0;
  async function createCourse(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    try {
      const course = await create.mutateAsync({ title: title.trim() });
      void utils.teacher.list.invalidate();
      setOpen(false);
      navigate(`/teacher/courses/${course.id}`);
    } catch {
      /* The mutation error stays visible beside the form. */
    }
  }
  return (
    <TeacherAccess access={access}>
      <div className="teacher-workspace">
        <header className="teacher-heading">
          <div>
            <span className="eyebrow">The teaching desk</span>
            <h1 className="serif page-heading">
              Make room for
              <br />
              better thinking.
            </h1>
            <p>
              Shape the lessons. Follow the progress. Help the next decision
              take form.
            </p>
          </div>
          <button
            className="button button-dark"
            onClick={() => {
              create.reset();
              setTitle("");
              setOpen(true);
            }}
          >
            <Plus size={18} /> Create a course
          </button>
        </header>
        <div className="teacher-summary-strip">
          <div>
            <strong>{courses.data?.length ?? "—"}</strong>
            <span>
              {access.user?.role === "admin"
                ? "Courses across the workspace"
                : "Courses on your desk"}
            </span>
          </div>
          <div>
            <strong>{courses.data ? publishedCount : "—"}</strong>
            <span>Published for learners</span>
          </div>
          <div className="teacher-summary-note">
            <span className="eyebrow">A thoughtful first draft</span>
            <p>Start privately. Publish when your course is ready.</p>
          </div>
        </div>
        <div className="teacher-section-title">
          <h2>Your courses</h2>
          {access.user?.role === "admin" && (
            <Link href="/teacher/users" className="teacher-text-link">
              Manage account roles <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
        {courses.isLoading ? (
          <TeacherLoading message="Gathering your courses…" />
        ) : courses.error ? (
          <TeacherError
            error={courses.error}
            retry={() => void courses.refetch()}
          />
        ) : !courses.data?.length ? (
          <section className="empty-state teacher-empty">
            <BookOpen size={32} strokeWidth={1.3} />
            <h2 className="serif">A blank page, full of possibility.</h2>
            <p>
              Your first course can begin with a single lesson. Add the
              structure as your teaching takes shape; nothing is visible to
              learners until you publish.
            </p>
            <button
              className="button button-primary"
              onClick={() => setOpen(true)}
            >
              Write your first course
            </button>
          </section>
        ) : (
          <div className="teacher-course-list">
            {courses.data.map((course, index) => (
              <article className="teacher-course-row" key={course.id}>
                <span className="teacher-course-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="teacher-course-copy">
                  <div className="teacher-inline">
                    <span
                      className={`pill teacher-status teacher-status-${course.status}`}
                    >
                      {course.status}
                    </span>
                    {course.document.demo && (
                      <span className="teacher-small">Demonstration</span>
                    )}
                  </div>
                  <h3 className="serif">
                    <Link href={`/teacher/courses/${course.id}`}>
                      {course.document.title}
                    </Link>
                  </h3>
                  <p>
                    {course.document.subtitle ||
                      "Your next learning experience, still taking shape."}
                  </p>
                  <span className="teacher-small">
                    {course.document.modules.length} modules ·{" "}
                    {allLessons(course.document).length} lessons · Revision{" "}
                    {course.revision}
                  </span>
                </div>
                <div className="teacher-course-actions">
                  <Link
                    className="button button-secondary"
                    href={`/teacher/courses/${course.id}`}
                  >
                    Edit course <ArrowUpRight size={15} />
                  </Link>
                  <Link
                    className="teacher-text-link"
                    href={`/teacher/courses/${course.id}/report`}
                  >
                    Progress & submissions
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
        <Dialog
          open={open}
          onOpenChange={value => {
            if (!create.isPending) setOpen(value);
          }}
        >
          <DialogContent
            className="teacher-dialog"
            showCloseButton={!create.isPending}
          >
            <DialogTitle className="serif">
              Give your course a beginning.
            </DialogTitle>
            <DialogDescription>
              Choose a working title. You can change it anytime before or after
              publication.
            </DialogDescription>
            <form onSubmit={createCourse} className="teacher-form-stack">
              <TextField
                label="Course title"
                placeholder="A clearer way to decide"
                value={title}
                onChange={event => setTitle(event.target.value)}
                maxLength={200}
                required
                autoFocus
                disabled={create.isPending}
              />
              {create.error && <TeacherError error={create.error} />}
              <div className="teacher-actions">
                <button
                  className="button button-dark"
                  disabled={create.isPending || !title.trim()}
                  type="submit"
                >
                  {create.isPending
                    ? "Creating your draft…"
                    : "Create private draft"}
                </button>
                <button
                  className="button button-secondary"
                  type="button"
                  disabled={create.isPending}
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </TeacherAccess>
  );
}
