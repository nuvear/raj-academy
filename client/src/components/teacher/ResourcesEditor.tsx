import { useState } from "react";
import { FileText, Plus, Trash2 } from "lucide-react";
import type { CourseResource, Lesson } from "@shared/learning";
import {
  TextField,
  SelectField,
  ConfirmDialog,
  newId,
} from "./EditorPrimitives";
import AssetUpload from "./AssetUpload";

export default function ResourcesEditor({
  resources,
  lessons,
  change,
  onUploadBusy,
}: {
  resources: CourseResource[];
  lessons: Lesson[];
  change: (update: (resources: CourseResource[]) => CourseResource[]) => void;
  onUploadBusy: (busy: boolean) => void;
}) {
  const [removal, setRemoval] = useState<CourseResource | null>(null);
  const patchResource = (id: string, patch: Partial<CourseResource>) =>
    change(current =>
      current.map(resource =>
        resource.id === id ? { ...resource, ...patch } : resource
      )
    );
  return (
    <section
      className="teacher-editor-section"
      aria-labelledby="resources-heading"
    >
      <div className="teacher-section-intro">
        <span className="eyebrow">03 / Take it with you</span>
        <h2 className="serif" id="resources-heading">
          Course resources
        </h2>
        <p>
          Add workbooks, references, or supporting files. Choose when each one
          becomes available.
        </p>
      </div>
      {!resources.length && (
        <div className="teacher-inset-empty">
          <FileText size={24} strokeWidth={1.3} />
          <p>
            A useful takeaway can keep a lesson alive long after it ends. Add a
            resource when you have one ready.
          </p>
        </div>
      )}
      <div className="teacher-resource-stack">
        {resources.map((resource, index) => (
          <article className="teacher-resource" key={resource.id}>
            <header className="teacher-module-header">
              <span className="eyebrow">
                Resource {String(index + 1).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="teacher-icon-button teacher-danger"
                aria-label={`Remove ${resource.title || "resource"}`}
                onClick={() => setRemoval(resource)}
              >
                <Trash2 size={16} />
              </button>
            </header>
            <div className="teacher-form-grid">
              <TextField
                label="Resource title"
                maxLength={250}
                value={resource.title}
                onChange={event =>
                  patchResource(resource.id, { title: event.target.value })
                }
                required
              />
              <SelectField
                label="Available after"
                value={resource.requiredLessonId || ""}
                onChange={event =>
                  patchResource(resource.id, {
                    requiredLessonId: event.target.value || undefined,
                  })
                }
                hint="No gate means enrolled learners can access this resource immediately."
              >
                <option value="">Enrollment — no lesson gate</option>
                {lessons.map(lesson => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.title || "Untitled lesson"}
                  </option>
                ))}
              </SelectField>
              <div className="teacher-span-full">
                <TextField
                  label="Resource description"
                  multiline
                  rows={2}
                  maxLength={10000}
                  value={resource.description}
                  onChange={event =>
                    patchResource(resource.id, {
                      description: event.target.value,
                    })
                  }
                />
              </div>
              <div className="teacher-span-full">
                <TextField
                  label="Resource URL"
                  maxLength={2048}
                  value={resource.url ?? ""}
                  onChange={event =>
                    patchResource(resource.id, {
                      url: event.target.value || undefined,
                      objectKey: undefined,
                      fileName: undefined,
                    })
                  }
                  hint={
                    resource.objectKey
                      ? `Stored attachment: ${resource.fileName || "uploaded file"}. Editing this URL replaces the attachment.`
                      : "Paste an HTTPS file URL or upload a file below."
                  }
                />
                <AssetUpload
                  label={
                    resource.objectKey
                      ? "Replace uploaded file"
                      : "Upload resource"
                  }
                  accept=".pdf,.zip,.txt,.md,.markdown,.csv,.png,.jpg,.jpeg,.gif,.webp,.mp4,.webm,.mp3,.m4a,.wav,.ogg,.opus,.flac"
                  onUploaded={asset => patchResource(resource.id, asset)}
                  onBusyChange={onUploadBusy}
                />
              </div>
            </div>
          </article>
        ))}
      </div>
      <button
        type="button"
        className="button button-secondary"
        disabled={resources.length >= 200}
        onClick={() =>
          change(current => [
            ...current,
            {
              id: newId("resource"),
              title: "Untitled resource",
              description: "",
            },
          ])
        }
      >
        <Plus size={17} /> Add resource
      </button>
      <p className="teacher-small teacher-resource-note">
        Lesson gates control when download links are issued. An issued or
        externally hosted URL can still be shared; this is not DRM.
      </p>
      <ConfirmDialog
        open={Boolean(removal)}
        onOpenChange={open => {
          if (!open) setRemoval(null);
        }}
        title="Remove this resource?"
        description={`“${removal?.title || "Untitled resource"}” will be removed from the draft. Removing a resource does not delete the uploaded file from storage.`}
        confirmLabel="Remove resource"
        onConfirm={() => {
          if (removal)
            change(current =>
              current.filter(resource => resource.id !== removal.id)
            );
          setRemoval(null);
        }}
      />
    </section>
  );
}
