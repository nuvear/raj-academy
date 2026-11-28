import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { Brand, LearningShell } from "@/components/learning/LearningShell";
import { SignInPrompt } from "./shared";

export function AuthPage({ signup = false }: { signup?: boolean }) {
  const auth = useAuth();
  const [, navigate] = useLocation();
  const [error, setError] = useState("");
  async function login() {
    try {
      await startLogin();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Sign-in isn't available. Please try again."
      );
    }
  }
  return (
    <div className="auth-page">
      <section className="auth-story">
        <Link className="auth-brand" href="/">
          <Brand expanded />
        </Link>
        <div className="auth-story-copy">
          <span className="eyebrow">A NEW WAY TO THINK</span>
          <h1>
            Better questions.
            <br />
            Better decisions.
            <br />
            <em>Better possibilities.</em>
          </h1>
          <div className="auth-story-line" />
          <p>
            Take your time. Make space for new ideas.
            <br />
            Build something that stays with you.
          </p>
        </div>
        <span className="auth-story-footer">
          RAJ ACADEMY / A BUSINESS LINE OF INNUIR PTE LTD
        </span>
      </section>
      <section className="auth-form">
        <Link href="/" className="text-link back-link">
          <ArrowLeft size={15} /> Back to your course
        </Link>
        <div className="auth-form-copy">
          <span className="eyebrow">
            {signup ? "BEGIN A NEW CHAPTER" : "YOUR LEARNING SPACE"}
          </span>
          <h2>
            {signup ? (
              <>
                Make room
                <br />
                <em>for learning.</em>
              </>
            ) : (
              <>
                Good to have
                <br />
                <em>you back.</em>
              </>
            )}
          </h2>
          <p>
            {signup
              ? "Create your learning profile, save your progress, and turn your reflections into a Decision OS."
              : "Your progress, reflections, and next chapter are waiting for you."}
          </p>
          {auth.user ? (
            <>
              <div className="signed-in-label">
                <Check size={17} /> Signed in as {auth.user.name ?? "learner"}
              </div>
              <button
                className="button button-dark"
                onClick={() => navigate("/onboarding")}
              >
                Continue to your profile <ArrowRight size={17} />
              </button>
            </>
          ) : (
            <button
              className="button button-dark auth-login-button"
              onClick={login}
              disabled={auth.loading}
            >
              {auth.loading
                ? "Checking your session…"
                : signup
                  ? "Create account with Google"
                  : "Continue with Google"}
              <ArrowUpRight size={17} />
            </button>
          )}
          {error && (
            <p role="alert" className="inline-error">
              {error}
            </p>
          )}
          <div className="auth-security">
            <LockKeyhole size={16} />
            <p>
              Secure account access through Google sign-in.
              <br />
              {signup
                ? "New learners start with learner access. Teacher access is granted by an administrator."
                : "No separate Raj Academy password to remember."}
            </p>
          </div>
          <p className="auth-switch">
            {signup ? "Already part of the course?" : "A new chapter ahead?"}{" "}
            <Link href={signup ? "/login" : "/signup"}>
              {signup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
        <div className="auth-form-footer">
          LEARN WITH INTENTION. ACT WITH CONFIDENCE.
        </div>
      </section>
    </div>
  );
}
export function OnboardingPage() {
  const auth = useAuth();
  const profile = trpc.profile.get.useQuery(undefined, {
    enabled: !!auth.user,
  });
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const update = trpc.profile.update.useMutation({
    onSuccess: async () => {
      await utils.profile.get.invalidate();
      await utils.auth.me.invalidate();
      toast.success("Your learning profile is saved.");
      navigate("/");
    },
  });
  useEffect(() => {
    if (auth.user) setName(auth.user.name ?? "");
  }, [auth.user?.id]);
  useEffect(() => {
    if (profile.data) setGoal(profile.data.goal);
  }, [profile.data]);
  return (
    <LearningShell>
      <div className="onboarding-page">
        <span className="eyebrow">LEARN WITH INTENTION</span>
        <h1 className="display-title">
          Your learning.
          <br />
          <em>Your direction.</em>
        </h1>
        {auth.loading ? (
          <p>Checking your account…</p>
        ) : !auth.user ? (
          <SignInPrompt />
        ) : profile.error ? (
          <div className="error-state">
            <p>Your profile couldn't be loaded.</p>
            <button
              onClick={() => profile.refetch()}
              className="button button-secondary"
            >
              Retry
            </button>
          </div>
        ) : (
          <form
            onSubmit={async event => {
              event.preventDefault();
              try {
                await update.mutateAsync({
                  name: name.trim(),
                  goal: goal.trim(),
                });
              } catch (error) {
                toast.error(
                  error instanceof Error
                    ? error.message
                    : "Your profile couldn't be saved."
                );
              }
            }}
          >
            <p className="page-lead">
              Start with a name and a little intention. What would you like this
              learning to change?
            </p>
            <label className="field">
              <span>Your name</span>
              <input
                required
                value={name}
                onChange={event => setName(event.target.value)}
                maxLength={120}
                autoComplete="name"
              />
            </label>
            <label className="field">
              <span>Your learning goal</span>
              <textarea
                required
                value={goal}
                onChange={event => setGoal(event.target.value)}
                rows={5}
                maxLength={2000}
                placeholder="I want to make a difficult decision with more clarity…"
              />
            </label>
            <p className="form-help">
              Your learning goal is part of your private profile. You can update
              it whenever your direction changes.
            </p>
            <button
              className="button button-primary"
              disabled={
                update.isPending ||
                profile.isLoading ||
                !name.trim() ||
                !goal.trim()
              }
              type="submit"
            >
              {update.isPending ? "Saving…" : "Save and continue"}
              <ArrowRight size={17} />
            </button>
          </form>
        )}
      </div>
    </LearningShell>
  );
}
export function OnboardingGuard() {
  const auth = useAuth();
  const profile = trpc.profile.get.useQuery(undefined, {
    enabled: !!auth.user,
    retry: false,
  });
  const [location, navigate] = useLocation();
  useEffect(() => {
    if (
      auth.user &&
      profile.data &&
      !profile.data.onboarded &&
      !["/onboarding", "/login", "/signup"].includes(location) &&
      !location.startsWith("/teacher")
    )
      navigate("/onboarding");
  }, [auth.user?.id, profile.data?.onboarded, location]);
  return null;
}
