import { useState } from "react";
import { RefreshCw } from "lucide-react";
import type { Lesson } from "@shared/learning";
import { safeAssetUrl } from "./EditorPrimitives";

export default function DraftMedia({ lesson }: { lesson: Lesson }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const url = safeAssetUrl(lesson.mediaUrl);
  if (!url)
    return (
      <div className="teacher-inset-empty">
        Add a playable HTTPS {lesson.kind} URL or upload a file to preview this
        lesson’s media.
      </div>
    );
  const common = {
    controls: true,
    preload: "metadata" as const,
    src: url,
    className: "teacher-preview-media",
    "aria-label": lesson.title,
    onLoadedMetadata: () => setState("ready"),
    onError: () => setState("error"),
  };
  return (
    <div className="teacher-draft-media">
      {lesson.kind === "video" ? (
        <video
          key={attempt}
          {...common}
          poster={safeAssetUrl(lesson.posterUrl)}
        />
      ) : (
        <audio key={attempt} {...common} />
      )}
      {state === "loading" && (
        <p className="teacher-small" role="status">
          Loading media details…
        </p>
      )}
      {state === "ready" && (
        <p className="teacher-small">
          Native playback preview. Playback here does not record learner
          completion.
        </p>
      )}
      {state === "error" && (
        <div className="teacher-media-error" role="alert">
          <p>
            This {lesson.kind} couldn’t be loaded. Check that the URL points to
            a playable file and is accessible to the browser.
          </p>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              setState("loading");
              setAttempt(value => value + 1);
            }}
          >
            <RefreshCw size={15} />
            Retry playback
          </button>
        </div>
      )}
    </div>
  );
}
