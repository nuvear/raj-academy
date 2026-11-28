import { Link } from "wouter";
import { Download, LockKeyhole, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { resourceUnlocked, type CourseResource } from "@shared/learning";
import { LearningShell } from "@/components/learning/LearningShell";
import NotFound from "@/pages/NotFound";

export function CourseState({
  query,
}: {
  query: { isLoading: boolean; error: any; refetch: () => unknown };
}) {
  if (query.error?.data?.code === "NOT_FOUND") return <NotFound />;
  return (
    <LearningShell>
      <div className="empty-state">
        <span className="eyebrow">Raj Academy</span>
        <h1>
          {query.isLoading
            ? "A moment for learning."
            : "We couldn't load this course."}
        </h1>
        <p>
          {query.isLoading
            ? "Preparing your learning space…"
            : "Check your connection and try again. Your progress is safe."}
        </p>
        {!query.isLoading && (
          <button
            className="button button-dark"
            onClick={() => query.refetch()}
          >
            <RefreshCw size={16} /> Try again
          </button>
        )}
      </div>
    </LearningShell>
  );
}
export function SignInPrompt({
  title = "Keep your learning with you.",
}: {
  title?: string;
}) {
  return (
    <div className="sign-in-prompt panel">
      <LockKeyhole size={23} />
      <h2>{title}</h2>
      <p>
        Sign in to save progress, access course resources, and build your
        projects.
      </p>
      <Link href="/login" className="button button-dark">
        Sign in
      </Link>
      <Link href="/signup" className="text-link">
        Create an account
      </Link>
    </div>
  );
}
export function ResourceDownload({
  courseId,
  resource,
  enrolled,
  completedIds,
}: {
  courseId: number;
  resource: CourseResource;
  enrolled: boolean;
  completedIds: string[];
}) {
  const utils = trpc.useUtils();
  const [pending, setPending] = useState(false);
  const unlocked = resourceUnlocked(resource, completedIds);
  async function download() {
    setPending(true);
    try {
      const result = await utils.learning.download.fetch({
        courseId,
        resourceId: resource.id,
      });
      const anchor = document.createElement("a");
      anchor.href = result.url;
      anchor.download = result.fileName;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Download unavailable. Try again."
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="resource-download">
      {!enrolled ? (
        <Link href="/login" className="button button-secondary">
          <LockKeyhole size={16} /> Sign in & enroll
        </Link>
      ) : !unlocked ? (
        <span className="locked-resource">
          <LockKeyhole size={16} /> Complete the linked lesson to unlock
        </span>
      ) : (
        <button
          className="button button-secondary"
          onClick={download}
          disabled={pending}
        >
          <Download size={16} /> {pending ? "Preparing…" : "Download resource"}
        </button>
      )}
    </div>
  );
}
