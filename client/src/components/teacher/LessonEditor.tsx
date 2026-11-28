import type { Lesson, LessonKind } from "@shared/learning";
import { TextField, SelectField } from "./EditorPrimitives";
import AssetUpload from "./AssetUpload";

export default function LessonEditor({
  lesson,
  update,
  onUploadBusy,
}: {
  lesson: Lesson;
  update: (patch: Partial<Lesson>) => void;
  onUploadBusy: (busy: boolean) => void;
}) {
  const isMedia = lesson.kind === "video" || lesson.kind === "audio";
  const completionRule = lesson.completionRule ?? "manual";
  function changeKind(kind: LessonKind) {
    update({
      kind,
      completionRule:
        kind === "project"
          ? "submission"
          : kind === "video" || kind === "audio"
            ? "media"
            : "manual",
    });
  }
  return (
    <div className="teacher-lesson-fields">
      <div className="teacher-form-grid">
        <TextField
          label="Lesson title"
          value={lesson.title}
          onChange={event => update({ title: event.target.value })}
          maxLength={250}
          required
        />
        <SelectField
          label="Lesson kind"
          value={lesson.kind}
          onChange={event => changeKind(event.target.value as LessonKind)}
        >
          <option value="reading">Reading</option>
          <option value="video">Video</option>
          <option value="audio">Audio</option>
          <option value="prompt">Copyable prompt</option>
          <option value="project">Project</option>
        </SelectField>
        <TextField
          label="Estimated minutes"
          type="number"
          min={0}
          max={600}
          step={1}
          value={lesson.minutes}
          onChange={event => update({ minutes: Number(event.target.value) })}
        />
        <SelectField
          label="Completion rule"
          value={completionRule}
          onChange={event =>
            update({
              completionRule: event.target.value as Lesson["completionRule"],
            })
          }
          hint={
            isMedia
              ? "Choose manual completion, or require at least 90% playback."
              : lesson.kind === "project"
                ? "Choose manual completion, or require a submitted learner response."
                : "Prompt lessons may require a response, or let learners mark the activity complete."
          }
        >
          <option value="manual">Learner marks complete</option>
          {isMedia && <option value="media">Media playback complete</option>}
          {(lesson.kind === "project" || lesson.kind === "prompt") && (
            <option value="submission">Project submitted</option>
          )}
        </SelectField>
        <div className="teacher-span-full">
          <TextField
            label="Lesson description"
            multiline
            rows={2}
            maxLength={10000}
            value={lesson.description}
            onChange={event => update({ description: event.target.value })}
            placeholder="Set the intention for this lesson"
          />
        </div>
        <div className="teacher-span-full">
          <TextField
            label="Lesson body (Markdown)"
            multiline
            rows={9}
            maxLength={100000}
            className="teacher-code-input"
            value={lesson.content}
            onChange={event => update({ content: event.target.value })}
            hint="Use headings, lists, links, and emphasis. Open draft preview to see the reading experience."
            placeholder={
              lesson.kind === "project"
                ? "## Your practice\nDescribe the task and what learners should submit."
                : "## Begin here\nWrite something worth thinking about."
            }
          />
        </div>
        {isMedia && (
          <>
            <div className="teacher-span-full">
              <TextField
                label={lesson.kind === "video" ? "Video URL" : "Audio URL"}
                value={lesson.mediaUrl ?? ""}
                maxLength={2048}
                onChange={event =>
                  update({ mediaUrl: event.target.value || undefined })
                }
                hint="Use a direct, playable HTTPS file URL or uploaded storage path, not a video platform’s watch-page link."
              />
              <AssetUpload
                label={`Upload ${lesson.kind}`}
                accept={
                  lesson.kind === "video"
                    ? "video/mp4,video/webm,.mp4,.webm"
                    : "audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/flac,audio/webm,.mp3,.m4a,.wav,.ogg,.opus,.flac,.webm"
                }
                onUploaded={asset => update({ mediaUrl: asset.url })}
                onBusyChange={onUploadBusy}
              />
            </div>
            <div className="teacher-span-full">
              <TextField
                label="Poster image URL"
                value={lesson.posterUrl ?? ""}
                maxLength={2048}
                onChange={event =>
                  update({ posterUrl: event.target.value || undefined })
                }
                hint="Optional HTTPS image URL or uploaded storage path for this lesson’s media."
              />
            </div>
          </>
        )}
        {lesson.kind === "prompt" && (
          <div className="teacher-span-full">
            <TextField
              label="Copyable prompt"
              multiline
              rows={7}
              maxLength={30000}
              className="teacher-code-input"
              value={lesson.prompt ?? ""}
              onChange={event => update({ prompt: event.target.value })}
              hint="Learners can copy this text exactly as written."
            />
          </div>
        )}
      </div>
      <p className="teacher-small teacher-stable-id">
        Stable lesson ID: {lesson.id}
      </p>
    </div>
  );
}
