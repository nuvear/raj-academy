import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  GraduationCap,
  LayoutDashboard,
  List,
  LogOut,
  Menu,
  PenLine,
  Play,
  Shapes,
  Shield,
  X,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  completionPercent,
  type CourseView,
  type LearnerProgress,
  type LessonKind,
} from "@shared/learning";

const MARK = `${import.meta.env.BASE_URL}brand/raj-seal.webp`;
export function Brand({ expanded = false }: { expanded?: boolean }) {
  return (
    <span className={`brand ${expanded ? "brand-expanded" : ""}`}>
      <img src={MARK} alt="Raj Academy" />
      <span className="brand-fallback" aria-hidden="true">
        Raj
      </span>
      {expanded && (
        <span className="brand-caption">
          A little learning.
          <br />A lasting difference.
        </span>
      )}
    </span>
  );
}
export function KindIcon({
  kind,
  size = 17,
}: {
  kind: LessonKind;
  size?: number;
}) {
  const Icon =
    kind === "video" || kind === "audio"
      ? Play
      : kind === "project"
        ? Shield
        : kind === "prompt"
          ? PenLine
          : FileText;
  return <Icon size={size} strokeWidth={1.65} />;
}
export function LearningShell({
  children,
  course,
  progress,
  section = "course",
  lessonId,
  teacher = false,
}: {
  children: ReactNode;
  course?: CourseView;
  progress?: LearnerProgress;
  section?: string;
  lessonId?: string;
  teacher?: boolean;
}) {
  const auth = useAuth();
  const [location, navigate] = useLocation();
  const [open, setOpen] = useState(() => window.innerWidth > 1100 && !teacher);
  const [accountOpen, setAccountOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const base = course ? `/courses/${course.slug}` : "/";
  const percent = course
    ? completionPercent(course.document, progress?.completedLessonIds ?? [])
    : 0;
  const validIds = new Set(
    course?.document.modules.flatMap(module =>
      module.lessons.map(lesson => lesson.id)
    ) ?? []
  );
  const completed = new Set(
    (progress?.completedLessonIds ?? []).filter(id => validIds.has(id))
  );
  useEffect(() => {
    if (course?.document.modules[0])
      setExpanded(current => ({
        [course.document.modules[0].id]: true,
        ...current,
      }));
  }, [course?.id]);
  useEffect(() => {
    if (window.innerWidth < 1100) setOpen(false);
  }, [location]);
  useEffect(() => {
    if (!open) return;
    if (window.innerWidth <= 1100) closeRef.current?.focus();
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key === "Tab" && window.innerWidth <= 1100) {
        const elements = drawerRef.current?.querySelectorAll<HTMLElement>(
          "a[href],button:not(:disabled)"
        );
        if (!elements?.length) return;
        const first = elements[0],
          last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);
  const links = [
    { name: "Overview", icon: LayoutDashboard, href: base, id: "overview" },
    {
      name: "Course",
      icon: BookOpen,
      href: course?.document.modules[0]?.lessons[0]
        ? `${base}/lessons/${course.document.modules[0].lessons[0].id}`
        : base,
      id: "course",
    },
    {
      name: "Toolkit",
      icon: Shapes,
      href: course
        ? `/toolkit?course=${encodeURIComponent(course.slug)}`
        : "/toolkit",
      id: "toolkit",
    },
    {
      name: "Projects",
      icon: Shield,
      href: course
        ? `/projects?course=${encodeURIComponent(course.slug)}`
        : "/projects",
      id: "projects",
    },
  ];
  return (
    <div
      className={`learning-app ${open && course && !teacher ? "has-syllabus" : ""} ${teacher ? "teacher-app" : ""}`}
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <nav className="rail" aria-label="Main navigation">
        <Link href="/" className="rail-logo" aria-label="Raj Academy home">
          <Brand />
        </Link>
        <div className="rail-links">
          {links.map(({ name, icon: Icon, href, id }) => (
            <Link
              href={href}
              key={id}
              className={`rail-link ${section === id && !teacher ? "active" : ""}`}
              aria-current={section === id && !teacher ? "page" : undefined}
            >
              <Icon size={21} strokeWidth={1.65} />
              <span>{name}</span>
            </Link>
          ))}
          {(auth.user?.role === "teacher" || auth.user?.role === "admin") && (
            <Link
              href="/teacher"
              className={`rail-link ${teacher ? "active" : ""}`}
            >
              <GraduationCap size={22} />
              <span>Teach</span>
            </Link>
          )}
        </div>
        <div className="rail-bottom">
          <button
            className="rail-link"
            aria-label="Account menu"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen(!accountOpen)}
          >
            <Menu size={21} />
            <span>Account</span>
          </button>
        </div>
      </nav>
      {accountOpen && (
        <div className="account-menu panel">
          <p className="eyebrow">Your learning space</p>
          <strong>{auth.user?.name ?? "Make room for learning"}</strong>
          {auth.user ? (
            <>
              <Link href="/onboarding">
                Your profile <ArrowUpRight size={16} />
              </Link>
              <button
                onClick={async () => {
                  await auth.logout();
                  setAccountOpen(false);
                  navigate("/login");
                }}
              >
                <LogOut size={16} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login">
                Sign in <ArrowUpRight size={16} />
              </Link>
              <Link href="/signup">Create an account</Link>
            </>
          )}
        </div>
      )}
      {course && !teacher && (
        <>
          <button
            ref={toggleRef}
            className="syllabus-toggle icon-button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close course syllabus" : "Open course syllabus"}
            aria-controls="course-syllabus"
            aria-expanded={open}
          >
            <List size={21} />
          </button>
          {open && (
            <>
              <button
                className="syllabus-backdrop"
                aria-label="Close syllabus"
                onClick={() => setOpen(false)}
              />
              <aside
                className="syllabus"
                id="course-syllabus"
                ref={drawerRef}
                aria-label="Course syllabus"
              >
                <div className="syllabus-head">
                  <div className="syllabus-brandline">
                    <span className="eyebrow">Your learning path</span>
                    <button
                      ref={closeRef}
                      className="icon-button"
                      aria-label="Close syllabus"
                      onClick={() => setOpen(false)}
                    >
                      <X size={17} />
                    </button>
                  </div>
                  <h2>{course.document.title}</h2>
                  <div className="progress-line">
                    <span>{percent}% complete</span>
                    <span>
                      {completed.size}/
                      {course.document.modules.reduce(
                        (sum, mod) => sum + mod.lessons.length,
                        0
                      )}{" "}
                      lessons
                    </span>
                  </div>
                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label="Course completion"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                  >
                    <i style={{ width: `${percent}%` }} />
                  </div>
                </div>
                <Link
                  href={base}
                  className={`syllabus-overview ${!lessonId ? "selected" : ""}`}
                >
                  <ArrowLeft size={15} /> Course overview
                </Link>
                {course.document.modules.map((mod, index) => (
                  <div className="syllabus-module" key={mod.id}>
                    <button
                      className="module-toggle"
                      onClick={() =>
                        setExpanded({
                          ...expanded,
                          [mod.id]: !expanded[mod.id],
                        })
                      }
                      aria-expanded={!!expanded[mod.id]}
                    >
                      <span className="module-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <strong>{mod.title}</strong>
                        <small>
                          {
                            mod.lessons.filter(item => completed.has(item.id))
                              .length
                          }
                          /{mod.lessons.length} lessons ·{" "}
                          {mod.lessons.reduce(
                            (sum, item) => sum + item.minutes,
                            0
                          )}{" "}
                          min
                        </small>
                      </span>
                      <ChevronDown
                        className={expanded[mod.id] ? "rotated" : ""}
                        size={15}
                      />
                    </button>
                    {expanded[mod.id] && (
                      <div className="syllabus-lessons">
                        {mod.lessons.map(lesson => (
                          <Link
                            href={`${base}/lessons/${lesson.id}`}
                            key={lesson.id}
                            className={`syllabus-lesson ${lessonId === lesson.id ? "selected" : ""}`}
                            aria-current={
                              lessonId === lesson.id ? "page" : undefined
                            }
                          >
                            <span
                              className={`lesson-icon ${completed.has(lesson.id) ? "done" : ""}`}
                            >
                              {completed.has(lesson.id) ? (
                                <Check size={16} />
                              ) : (
                                <KindIcon kind={lesson.kind} />
                              )}
                            </span>
                            <span>
                              <strong>{lesson.title}</strong>
                              <small>
                                {completed.has(lesson.id)
                                  ? "Lesson complete"
                                  : `${lesson.kind === "prompt" ? "AI activity" : lesson.kind} · ${lesson.minutes} min`}
                              </small>
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div className="syllabus-footer">
                  <span className="mini-seal">Raj</span>
                  <span>
                    Small steps.
                    <br />
                    Better decisions.
                  </span>
                </div>
              </aside>
            </>
          )}
        </>
      )}
      <main className="app-main" id="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <Link href="/catalog">Learning library</Link>
            <ChevronRight size={13} />
            <span>
              {teacher
                ? "Teacher workspace"
                : (course?.document.title ?? "Decision-making")}
            </span>
          </div>
          <div className="topbar-right">
            {auth.user ? (
              <>
                <span className="topbar-name">
                  {auth.user.name?.split(" ")[0] ?? "Learner"}
                </span>
                <button
                  className="avatar"
                  aria-label="Open account menu"
                  onClick={() => setAccountOpen(!accountOpen)}
                >
                  {auth.user.name?.slice(0, 1).toUpperCase() ?? "R"}
                </button>
              </>
            ) : (
              <Link href="/login" className="text-link">
                Sign in <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <span>Raj Academy</span>
          <span>
            A business line of Innuir Pte Ltd. Learn with intention. Act with
            confidence.
          </span>
          <Link href="/catalog">
            Explore courses <ArrowUpRight size={13} />
          </Link>
        </footer>
      </main>
    </div>
  );
}
