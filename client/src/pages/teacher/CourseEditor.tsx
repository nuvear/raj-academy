import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Eye, Pencil, Save, Upload, Download } from "lucide-react";
import type {
  CourseDocument,
  CourseModule,
  CourseView,
} from "@shared/learning";
import { allLessons } from "@shared/learning";
import { trpc } from "@/lib/trpc";
import {
  TeacherAccess,
  TeacherLoading,
  TeacherError,
  errorCode,
  errorMessage,
  useTeacherAccess,
} from "@/components/teacher/TeacherAccess";
import { ConfirmDialog } from "@/components/teacher/EditorPrimitives";
import CourseDetails from "@/components/teacher/CourseDetails";
import CurriculumEditor from "@/components/teacher/CurriculumEditor";
import ResourcesEditor from "@/components/teacher/ResourcesEditor";
import DraftPreview from "@/components/teacher/DraftPreview";
import { changeCurriculum } from "@/components/teacher/courseDraft";

export default function CourseEditor({ id }: { id: string }) {
  const access = useTeacherAccess();
  const courseId = Number(id);
  const validId = Number.isSafeInteger(courseId) && courseId > 0;
  const utils = trpc.useUtils();
  const course = trpc.teacher.get.useQuery(
    { id: courseId },
    {
      enabled: access.allowed && validId,
      retry: false,
      refetchOnWindowFocus: false,
    }
  );
  const save = trpc.teacher.save.useMutation();
  const publish = trpc.teacher.publish.useMutation();
  const unpublish = trpc.teacher.unpublish.useMutation();
  const [document, setDocument] = useState<CourseDocument | null>(null);
  const [base, setBase] = useState<CourseView | null>(null);
  const loadedId = useRef<number | null>(null);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState<unknown>(null);
  const [dialog, setDialog] = useState<
    "publish" | "unpublish" | "reload" | null
  >(null);
  const [reloading, setReloading] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const dirty = Boolean(
    document &&
      base &&
      JSON.stringify(document) !== JSON.stringify(base.document)
  );
  const busy =
    save.isPending || publish.isPending || unpublish.isPending || reloading;
  const conflict = errorCode(actionError) === "CONFLICT";
  const waiting = busy || uploadCount > 0;

  function adopt(view: CourseView) {
    setDocument(structuredClone(view.document));
    setBase(view);
    loadedId.current = view.id;
    utils.teacher.get.setData({ id: view.id }, view);
  }
  useEffect(() => {
    if (course.data && loadedId.current !== courseId) {
      setDocument(structuredClone(course.data.document));
      setBase(course.data);
      loadedId.current = courseId;
      setNotice("");
      setActionError(null);
      setMode("edit");
      setDialog(null);
    }
  }, [courseId, course.data]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function patchDocument(patch: Partial<CourseDocument>) {
    setDocument(current => (current ? { ...current, ...patch } : current));
    setNotice("");
  }
  function changeModules(change: (modules: CourseModule[]) => CourseModule[]) {
    setDocument(current =>
      current ? changeCurriculum(current, change) : current
    );
    setNotice("");
  }
  function onUploadBusy(value: boolean) {
    setUploadCount(current => Math.max(0, current + (value ? 1 : -1)));
  }
  async function saveDraft() {
    if (!document || !base || waiting) return;
    setActionError(null);
    setNotice("");
    try {
      const updated = await save.mutateAsync({
        id: courseId,
        revision: base.revision,
        document,
      });
      adopt(updated);
      setNotice("Draft saved. Your published course, if any, has not changed.");
      void utils.teacher.list.invalidate();
    } catch (error) {
      setActionError(error);
    }
  }
  async function reloadDraft() {
    setReloading(true);
    setNotice("");
    try {
      const updated = await utils.teacher.get.fetch({ id: courseId });
      adopt(updated);
      setActionError(null);
      setDialog(null);
      setNotice("Latest saved draft loaded.");
    } catch (error) {
      setActionError(error);
    } finally {
      setReloading(false);
    }
  }
  async function changePublication(action: "publish" | "unpublish") {
    if (!base || waiting || (action === "publish" && dirty)) return;
    setActionError(null);
    setNotice("");
    try {
      const latest =
        action === "publish"
          ? await publish.mutateAsync({ id: courseId, revision: base.revision })
          : await unpublish.mutateAsync({
              id: courseId,
              revision: base.revision,
            });
      setDialog(null);
      // Only the completed server mutation changes publication state and revision.
      if (action === "unpublish" && dirty) {
        setBase(latest);
        utils.teacher.get.setData({ id: courseId }, latest);
      } else adopt(latest);
      setNotice(
        action === "publish"
          ? "Course published. Learners now see the saved snapshot."
          : "Course unpublished. Your draft and learner records are retained."
      );
      void utils.teacher.list.invalidate();
    } catch (error) {
      setActionError(error);
    }
  }
  function exportDraft() {
    if (!document) return;
    const blob = new Blob(
      [
        JSON.stringify(
          { courseId, revision: base?.revision, document },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const anchor = window.document.createElement("a");
    anchor.href = url;
    anchor.download = `course-${courseId}-unsaved-draft.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <TeacherAccess access={access}>
      {!validId ? (
        <div className="teacher-workspace">
          <TeacherError
            error={
              new Error(
                "That course ID is not valid. Return to your teaching desk and choose a course."
              )
            }
          />
          <Link href="/teacher" className="button button-secondary">
            Back to your courses
          </Link>
        </div>
      ) : course.isLoading ||
        !document ||
        !base ||
        loadedId.current !== courseId ? (
        <div className="teacher-workspace">
          {course.error ? (
            <TeacherError
              error={course.error}
              retry={() => void course.refetch()}
            />
          ) : (
            <TeacherLoading message="Opening your private course draft…" />
          )}
        </div>
      ) : (
        <div className="teacher-workspace teacher-editor">
          <div className="teacher-editor-topline">
            <Link
              href="/teacher"
              className="teacher-text-link"
              onClick={event => {
                if (
                  dirty &&
                  !window.confirm(
                    "Leave this course? Your unsaved changes will be lost."
                  )
                )
                  event.preventDefault();
              }}
            >
              <ArrowLeft size={16} /> Teaching desk
            </Link>
            <Link
              href={`/teacher/courses/${courseId}/report`}
              className="teacher-text-link"
              onClick={event => {
                if (
                  dirty &&
                  !window.confirm(
                    "Open the report? Your unsaved changes will be lost."
                  )
                )
                  event.preventDefault();
              }}
            >
              Progress & submissions
            </Link>
          </div>
          <header className="teacher-heading teacher-editor-heading">
            <div>
              <span className="eyebrow">
                Course authoring / Revision {base.revision}
              </span>
              <h1 className="serif page-heading">
                {document.title || "A course taking shape."}
              </h1>
              <div className="teacher-inline">
                <span
                  className={`pill teacher-status teacher-status-${base.status}`}
                >
                  {base.status}
                </span>
                <span className="teacher-small">
                  {allLessons(document).length} lessons ·{" "}
                  {document.modules.length} modules
                </span>
              </div>
            </div>
          </header>
          <div className="teacher-editor-toolbar">
            <div
              className="teacher-mode-switch"
              role="group"
              aria-label="Editor view"
            >
              <button
                type="button"
                aria-pressed={mode === "edit"}
                onClick={() => setMode("edit")}
                disabled={uploadCount > 0}
              >
                <Pencil size={16} /> Edit
              </button>
              <button
                type="button"
                aria-pressed={mode === "preview"}
                onClick={() => setMode("preview")}
                disabled={uploadCount > 0}
              >
                <Eye size={16} /> Draft preview
              </button>
            </div>
            <div className="teacher-save-actions">
              <span
                className={`teacher-save-state ${dirty ? "teacher-unsaved" : ""}`}
                role="status"
              >
                {uploadCount > 0
                  ? "Uploading attachment…"
                  : dirty
                    ? "Unsaved changes"
                    : "All changes saved"}
              </span>
              <button
                type="button"
                className="button button-secondary"
                disabled={waiting || !dirty || conflict}
                onClick={() => void saveDraft()}
              >
                <Save size={16} />
                {save.isPending ? "Saving…" : "Save draft"}
              </button>
              <button
                type="button"
                className="button button-primary"
                disabled={waiting || dirty || conflict}
                onClick={() => setDialog("publish")}
              >
                <Upload size={16} />
                {base.status === "published" ? "Republish" : "Publish course"}
              </button>
            </div>
          </div>
          {dirty && (
            <div className="teacher-draft-reminder">
              <p>
                Your edits are private and unsaved. Save the draft before
                publishing; saving alone never changes the learner’s course.
              </p>
            </div>
          )}
          {notice && (
            <p className="teacher-notice" role="status">
              {notice}
            </p>
          )}
          {Boolean(actionError) &&
            (conflict ? (
              <section className="teacher-conflict error-state" role="alert">
                <h2>Another saved revision is ahead of this draft.</h2>
                <p>
                  {errorMessage(actionError)} Your edits are still here.
                  Download a copy before loading the latest saved version, then
                  reconcile your changes.
                </p>
                <div className="teacher-actions">
                  <button className="button button-dark" onClick={exportDraft}>
                    <Download size={16} /> Download my draft
                  </button>
                  <button
                    className="button button-secondary"
                    onClick={() => setDialog("reload")}
                    disabled={waiting}
                  >
                    Load latest revision
                  </button>
                </div>
              </section>
            ) : (
              <TeacherError
                error={actionError}
                retry={() => {
                  if (dialog === "publish" || dialog === "unpublish")
                    void changePublication(dialog);
                  else void saveDraft();
                }}
              />
            ))}
          {mode === "preview" ? (
            <DraftPreview document={document} dirty={dirty} />
          ) : (
            <fieldset disabled={waiting} className="teacher-editor-fields">
              <legend className="sr-only">Course draft fields</legend>
              <CourseDetails document={document} update={patchDocument} />
              <CurriculumEditor
                modules={document.modules}
                change={changeModules}
                onUploadBusy={onUploadBusy}
              />
              <ResourcesEditor
                resources={document.resources}
                lessons={allLessons(document)}
                change={change => {
                  setDocument(current =>
                    current
                      ? { ...current, resources: change(current.resources) }
                      : current
                  );
                  setNotice("");
                }}
                onUploadBusy={onUploadBusy}
              />
            </fieldset>
          )}
          <footer className="teacher-editor-footer">
            <div>
              <h2 className="serif">Your draft is a separate space.</h2>
              <p>
                Publishing creates the learner-facing snapshot. Unpublishing
                removes public access without deleting this course or its
                learning records.
              </p>
            </div>
            <div className="teacher-actions">
              <button
                type="button"
                className="button button-secondary"
                disabled={waiting}
                onClick={() => setDialog("reload")}
              >
                Reload saved draft
              </button>
              {base.status === "published" && (
                <button
                  type="button"
                  className="teacher-text-link teacher-danger"
                  disabled={waiting}
                  onClick={() => setDialog("unpublish")}
                >
                  Unpublish course
                </button>
              )}
            </div>
          </footer>
          <ConfirmDialog
            open={dialog === "publish"}
            onOpenChange={open => {
              if (!open) setDialog(null);
            }}
            title={
              base.status === "published"
                ? "Publish this new snapshot?"
                : "Ready to share your course?"
            }
            description="Learners will see the currently saved draft. Check lesson content, media sources, and resource gates before publishing."
            confirmLabel={
              base.status === "published"
                ? "Publish updated course"
                : "Publish saved draft"
            }
            onConfirm={() => void changePublication("publish")}
            busy={busy}
          >
            {dirty && <p role="alert">Save your changes before publishing.</p>}
            {publish.error && (
              <p className="teacher-inline-error" role="alert">
                {errorMessage(publish.error)}
              </p>
            )}
          </ConfirmDialog>
          <ConfirmDialog
            open={dialog === "unpublish"}
            onOpenChange={open => {
              if (!open) setDialog(null);
            }}
            title="Take this course out of view?"
            description="Learners will no longer have access to the published course. The draft, enrollment, progress, and submissions are retained. Unsaved edits in this editor will be kept."
            confirmLabel="Unpublish course"
            onConfirm={() => void changePublication("unpublish")}
            busy={busy}
          >
            {unpublish.error && (
              <p className="teacher-inline-error" role="alert">
                {errorMessage(unpublish.error)}
              </p>
            )}
          </ConfirmDialog>
          <ConfirmDialog
            open={dialog === "reload"}
            onOpenChange={open => {
              if (!open) setDialog(null);
            }}
            title="Load the latest saved draft?"
            description={
              dirty
                ? "This replaces the edits on your screen with the server’s latest saved revision. Download your draft first if you want to keep a copy."
                : "Refresh this course from the server to load the latest revision."
            }
            confirmLabel="Load saved version"
            onConfirm={() => void reloadDraft()}
            busy={busy}
          >
            {dirty && (
              <button
                type="button"
                className="teacher-text-link"
                onClick={exportDraft}
              >
                <Download size={16} /> Download my draft first
              </button>
            )}
          </ConfirmDialog>
        </div>
      )}
    </TeacherAccess>
  );
}
