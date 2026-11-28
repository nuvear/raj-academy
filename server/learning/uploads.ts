import { TRPCError } from "@trpc/server";
import { randomUUID } from "node:crypto";
import { storagePut } from "../storage";

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const formats: Record<
  string,
  { extensions: string[]; check: (b: Buffer) => boolean }
> = {
  "application/pdf": {
    extensions: ["pdf"],
    check: b => b.subarray(0, 5).toString() === "%PDF-",
  },
  "application/zip": {
    extensions: ["zip"],
    check: b =>
      ["504b0304", "504b0506", "504b0708"].includes(
        b.subarray(0, 4).toString("hex")
      ),
  },
  "video/mp4": {
    extensions: ["mp4"],
    check: b => b.subarray(4, 8).toString() === "ftyp",
  },
  "audio/mp4": {
    extensions: ["m4a", "mp4"],
    check: b => b.subarray(4, 8).toString() === "ftyp",
  },
  "audio/mpeg": {
    extensions: ["mp3"],
    check: b =>
      b.subarray(0, 3).toString() === "ID3" ||
      (b[0] === 255 && (b[1] & 224) === 224),
  },
  "audio/wav": {
    extensions: ["wav"],
    check: b =>
      b.subarray(0, 4).toString() === "RIFF" &&
      b.subarray(8, 12).toString() === "WAVE",
  },
  "audio/ogg": {
    extensions: ["ogg", "opus"],
    check: b => b.subarray(0, 4).toString() === "OggS",
  },
  "audio/flac": {
    extensions: ["flac"],
    check: b => b.subarray(0, 4).toString() === "fLaC",
  },
  "audio/webm": {
    extensions: ["webm"],
    check: b => b.subarray(0, 4).toString("hex") === "1a45dfa3",
  },
  "video/webm": {
    extensions: ["webm"],
    check: b => b.subarray(0, 4).toString("hex") === "1a45dfa3",
  },
  "image/png": {
    extensions: ["png"],
    check: b => b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
  },
  "image/jpeg": {
    extensions: ["jpg", "jpeg"],
    check: b => b[0] === 255 && b[1] === 216 && b[2] === 255,
  },
  "image/gif": {
    extensions: ["gif"],
    check: b => ["GIF87a", "GIF89a"].includes(b.subarray(0, 6).toString()),
  },
  "image/webp": {
    extensions: ["webp"],
    check: b =>
      b.subarray(0, 4).toString() === "RIFF" &&
      b.subarray(8, 12).toString() === "WEBP",
  },
};
function plainText(b: Buffer) {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(b);
    return (
      !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text) &&
      !/<\s*(?:script|html|svg|iframe|object)\b/i.test(text)
    );
  } catch {
    return false;
  }
}
for (const [mime, extensions] of [
  ["text/plain", ["txt"]],
  ["text/markdown", ["md", "markdown"]],
  ["text/csv", ["csv"]],
] as const)
  formats[mime] = { extensions: [...extensions], check: plainText };
export function validateUpload(input: {
  fileName: string;
  contentType: string;
  base64: string;
}): { bytes: Buffer; fileName: string; contentType: string } {
  const invalid = (message: string): never => {
    throw new TRPCError({ code: "BAD_REQUEST", message });
  };
  if (input.base64.length > Math.ceil(MAX_UPLOAD_BYTES / 3) * 4)
    invalid("Uploads must be at most 12 MiB");
  const paddingIndex = input.base64.indexOf("=");
  const core =
    paddingIndex < 0 ? input.base64 : input.base64.slice(0, paddingIndex);
  const padding = paddingIndex < 0 ? "" : input.base64.slice(paddingIndex);
  if (
    !input.base64 ||
    input.base64.length % 4 !== 0 ||
    /[^A-Za-z0-9+/]/.test(core) ||
    !["", "=", "=="].includes(padding)
  )
    invalid("Invalid base64 file");
  const bytes = Buffer.from(input.base64, "base64");
  if (bytes.toString("base64") !== input.base64) invalid("Invalid base64 file");
  if (!bytes.length || bytes.length > MAX_UPLOAD_BYTES)
    invalid("Uploads must contain data and be at most 12 MiB");
  const fileName = input.fileName.trim();
  if (
    !fileName ||
    fileName.length > 255 ||
    /[\\/\x00-\x1f]/.test(fileName) ||
    fileName === "." ||
    fileName === ".."
  )
    invalid("Invalid file name");
  const contentType = input.contentType.toLowerCase().trim();
  const format = formats[contentType];
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (!format || !format.extensions.includes(extension) || !format.check(bytes))
    invalid("File type, extension or file signature is not supported");
  return { bytes, fileName, contentType };
}
export async function uploadAsset(
  userId: number,
  input: { fileName: string; contentType: string; base64: string }
) {
  const file = validateUpload(input);
  const extension = file.fileName.split(".").pop()!.toLowerCase();
  const saved = await storagePut(
    `learning/${userId}/${randomUUID()}.${extension}`,
    file.bytes,
    file.contentType
  );
  return {
    url: saved.url,
    objectKey: saved.key,
    fileName: file.fileName,
    contentType: file.contentType,
    size: file.bytes.length,
  };
}
