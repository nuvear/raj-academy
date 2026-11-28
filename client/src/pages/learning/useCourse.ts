import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

export const DEFAULT_SLUG = "data-decision-making";
export function useCourse(
  slug = new URLSearchParams(window.location.search).get("course") ??
    DEFAULT_SLUG
) {
  const auth = useAuth();
  const course = trpc.learning.course.useQuery({ slug }, { retry: false });
  const progress = trpc.learning.progress.useQuery(
    { courseId: course.data?.id ?? 0 },
    { enabled: !!auth.user && !!course.data, retry: false }
  );
  return {
    auth,
    course,
    progress,
    state: progress.data ?? {
      enrolled: false,
      completedLessonIds: [],
      lastLessonId: null,
    },
  };
}
