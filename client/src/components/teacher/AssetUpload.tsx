import { useId, useState } from "react";
import { Upload } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "./TeacherAccess";

export type UploadedAsset = {
  url: string;
  objectKey: string;
  fileName: string;
};
const mimeByExtension: Record<string, string> = {
  pdf: "application/pdf",
  zip: "application/zip",
  mp4: "video/mp4",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  opus: "audio/ogg",
  flac: "audio/flac",
  webm: "video/webm",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  txt: "text/plain",
  md: "text/markdown",
  markdown: "text/markdown",
  csv: "text/csv",
};

function readBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string" || !result.includes(","))
        reject(
          new Error("This file couldn’t be read. Please choose it again.")
        );
      else resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () =>
      reject(new Error("This file couldn’t be read. Please choose it again."));
    reader.readAsDataURL(file);
  });
}

export default function AssetUpload({
  label = "Upload a file",
  accept,
  onUploaded,
  onBusyChange,
}: {
  label?: string;
  accept?: string;
  onUploaded: (asset: UploadedAsset) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const id = useId();
  const upload = trpc.teacher.upload.useMutation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState("");
  async function chooseFile(file: File) {
    setError(null);
    setSuccess("");
    if (file.size > 12 * 1024 * 1024) {
      setError(
        "This file is larger than 12 MiB. Compress it, or use a hosted media URL instead."
      );
      return;
    }
    if (!file.size) {
      setError("This file is empty. Choose a file with content to upload.");
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    const contentType = mimeByExtension[extension];
    if (!contentType) {
      setError(
        "Choose a supported file: PDF, ZIP, text, Markdown, CSV, an image, or MP4/WebM/MP3/M4A/WAV/OGG/FLAC media."
      );
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    try {
      const asset = await upload.mutateAsync({
        fileName: file.name,
        contentType,
        base64: await readBase64(file),
      });
      onUploaded(asset);
      setSuccess(
        `${asset.fileName} uploaded. Save the draft to keep this attachment.`
      );
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  return (
    <div className="teacher-upload">
      <label htmlFor={id} className="teacher-upload-label">
        <Upload size={16} /> {busy ? "Uploading securely…" : label}
      </label>
      <input
        id={id}
        type="file"
        accept={accept}
        disabled={busy}
        aria-describedby={`${id}-hint`}
        onChange={event => {
          const file = event.target.files?.[0];
          if (file) void chooseFile(file);
          event.target.value = "";
        }}
      />
      <small id={`${id}-hint`}>
        Maximum 12 MiB. Larger videos or audio can use a hosted URL.
      </small>
      {error && (
        <p className="teacher-inline-error" role="alert">
          {error} Choose the file again to retry.
        </p>
      )}
      {success && (
        <p className="teacher-inline-success" role="status">
          {success}
        </p>
      )}
    </div>
  );
}
