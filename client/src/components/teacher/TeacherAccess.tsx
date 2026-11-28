import type { ReactNode } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import "@/pages/teacher/teacher.css";

export function useTeacherAccess(adminOnly = false) {
  const auth = useAuth();
  const allowed = Boolean(
    auth.user &&
      (auth.user.role === "admin" ||
        (!adminOnly && auth.user.role === "teacher"))
  );
  return { ...auth, allowed };
}

export function TeacherAccess({
  access,
  adminOnly = false,
  children,
}: {
  access: ReturnType<typeof useTeacherAccess>;
  adminOnly?: boolean;
  children: ReactNode;
}) {
  if (access.loading)
    return <TeacherLoading message="Checking your workspace access…" />;
  if (access.error)
    return (
      <TeacherError error={access.error} retry={() => void access.refresh()} />
    );
  if (!access.user)
    return (
      <section className="teacher-workspace empty-state teacher-access">
        <span className="eyebrow">Teacher workspace</span>
        <h1 className="serif">Your teaching starts here.</h1>
        <p>
          Sign in with your teaching account to shape a course, follow your
          learners, and give thoughtful feedback.
        </p>
        <Link className="button button-dark" href="/login">
          Sign in
        </Link>
      </section>
    );
  if (!access.allowed)
    return (
      <section className="teacher-workspace empty-state teacher-access">
        <span className="eyebrow">Access required</span>
        <h1 className="serif">
          This desk is for {adminOnly ? "administrators" : "teachers"}.
        </h1>
        <p>
          You’re signed in as{" "}
          {access.user.name || access.user.email || "a learner"}.{" "}
          {adminOnly
            ? "Only an administrator can manage account roles."
            : "An administrator needs to grant your account teacher access before you can create or manage courses."}
        </p>
        <Link className="button button-secondary" href="/">
          Return to learning
        </Link>
        <button
          className="button button-secondary"
          onClick={() => void access.refresh()}
        >
          Check access again
        </button>
      </section>
    );
  return <>{children}</>;
}

export function TeacherLoading({
  message = "Opening your workspace…",
}: {
  message?: string;
}) {
  return (
    <div className="teacher-workspace teacher-loading" role="status">
      <span className="teacher-loading-mark" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something interrupted this request. Please try again.";
}

export function errorCode(error: unknown): string | undefined {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;
    if (data && typeof data === "object" && "code" in data)
      return String(data.code);
  }
  return undefined;
}

export function TeacherError({
  error,
  retry,
  title,
}: {
  error: unknown;
  retry?: () => void;
  title?: string;
}) {
  const code = errorCode(error);
  return (
    <div className="error-state teacher-error" role="alert">
      <h2>
        {title ||
          (code === "FORBIDDEN"
            ? "You don’t have access to this course."
            : code === "UNAUTHORIZED"
              ? "Your session needs a fresh start."
              : code === "NOT_FOUND"
                ? "We couldn’t find that course."
                : "We couldn’t finish that request.")}
      </h2>
      <p>{errorMessage(error)}</p>
      <div className="teacher-actions">
        {code === "UNAUTHORIZED" && (
          <Link className="button button-dark" href="/login">
            Sign in again
          </Link>
        )}
        {retry && (
          <button
            type="button"
            className="button button-secondary"
            onClick={retry}
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
