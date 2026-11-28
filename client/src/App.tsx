import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import NotFound from "@/pages/NotFound";
import CourseOverview from "@/pages/learning/CourseOverview";
import LessonPage from "@/pages/learning/LessonPage";
import {
  AuthPage,
  OnboardingPage,
  OnboardingGuard,
} from "@/pages/learning/AuthPages";
import {
  CatalogPage,
  ProjectsPage,
  ToolkitPage,
} from "@/pages/learning/WorkspacePages";
import { LearningShell } from "@/components/learning/LearningShell";
const TeacherDashboard = lazy(() => import("@/pages/teacher/TeacherDashboard"));
const CourseEditor = lazy(() => import("@/pages/teacher/CourseEditor"));
const CourseReport = lazy(() => import("@/pages/teacher/CourseReport"));
const AdminUsers = lazy(() => import("@/pages/teacher/AdminUsers"));
function TeacherFrame({ children }: { children: React.ReactNode }) {
  return (
    <LearningShell teacher>
      <Suspense
        fallback={
          <div className="empty-state">Preparing the teacher workspace…</div>
        }
      >
        {children}
      </Suspense>
    </LearningShell>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster position="top-right" />
          <OnboardingGuard />
          <Switch>
            <Route path="/">
              <CourseOverview />
            </Route>
            <Route path="/catalog" component={CatalogPage} />
            <Route path="/courses/:slug/lessons/:lessonId">
              {params => (
                <LessonPage slug={params.slug} lessonId={params.lessonId} />
              )}
            </Route>
            <Route path="/courses/:slug">
              {params => <CourseOverview slug={params.slug} />}
            </Route>
            <Route path="/toolkit" component={ToolkitPage} />
            <Route path="/projects" component={ProjectsPage} />
            <Route path="/login">
              <AuthPage />
            </Route>
            <Route path="/signup">
              <AuthPage signup />
            </Route>
            <Route path="/onboarding" component={OnboardingPage} />
            <Route path="/teacher">
              <TeacherFrame>
                <TeacherDashboard />
              </TeacherFrame>
            </Route>
            <Route path="/teacher/users">
              <TeacherFrame>
                <AdminUsers />
              </TeacherFrame>
            </Route>
            <Route path="/teacher/courses/:id/report">
              {params => (
                <TeacherFrame>
                  <CourseReport id={params.id} />
                </TeacherFrame>
              )}
            </Route>
            <Route path="/teacher/courses/:id">
              {params => (
                <TeacherFrame>
                  <CourseEditor id={params.id} />
                </TeacherFrame>
              )}
            </Route>
            <Route path="/404" component={NotFound} />
            <Route component={NotFound} />
          </Switch>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
