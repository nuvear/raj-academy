import { describe, expect, it } from "vitest";
import { MAX_UPLOAD_BYTES, validateUpload } from "./uploads";
const input = (
  fileName: string,
  contentType: string,
  bytes: string | Buffer
) => ({ fileName, contentType, base64: Buffer.from(bytes).toString("base64") });
describe("secure uploads", () => {
  it.each([
    ["a.pdf", "application/pdf", Buffer.from("%PDF-1.7\noriginal")],
    ["a.zip", "application/zip", Buffer.from("504b030400000000", "hex")],
    ["a.mp4", "video/mp4", Buffer.from("000000186674797069736f6d", "hex")],
    ["a.mp3", "audio/mpeg", Buffer.from("ID3original")],
    ["a.wav", "audio/wav", Buffer.from("RIFF0000WAVEoriginal")],
    ["a.ogg", "audio/ogg", Buffer.from("OggSoriginal")],
    ["a.flac", "audio/flac", Buffer.from("fLaCoriginal")],
    ["a.png", "image/png", Buffer.from("89504e470d0a1a0a00000000", "hex")],
    ["a.jpg", "image/jpeg", Buffer.from("ffd8ff0000", "hex")],
    ["a.gif", "image/gif", Buffer.from("GIF89a0000")],
    ["a.webp", "image/webp", Buffer.from("RIFF0000WEBPoriginal")],
    ["a.md", "text/markdown", Buffer.from("# Original workbook\nUseful text")],
    ["a.txt", "text/plain", Buffer.from("Original text")],
    ["a.csv", "text/csv", Buffer.from("criterion,evidence\ncost,verified\n")],
  ])("accepts supported signature for %s", (fileName, mime, bytes) => {
    expect(validateUpload(input(fileName, mime, bytes)).bytes).toEqual(bytes);
  });
  it("rejects disguised executables, MIME mismatch, SVG and HTML", () => {
    for (const file of [
      input("a.pdf", "application/pdf", "MZexe"),
      input("a.jpg", "image/png", Buffer.from("89504e470d0a1a0a", "hex")),
      input("a.svg", "image/svg+xml", "<svg/>"),
      input("a.txt", "text/plain", "<script>alert(1)</script>"),
      input("a.md", "text/markdown", Buffer.from([0, 1, 2])),
    ])
      expect(() => validateUpload(file)).toThrow();
  });
  it("rejects path traversal file names and invalid base64", () => {
    for (const name of [
      "../a.txt",
      "folder/a.txt",
      "folder\\a.txt",
      "a\u0000.txt",
    ])
      expect(() => validateUpload(input(name, "text/plain", "hello"))).toThrow(
        "file name"
      );
    expect(() =>
      validateUpload({
        fileName: "a.txt",
        contentType: "text/plain",
        base64: "%%%",
      })
    ).toThrow("base64");
    expect(() =>
      validateUpload({
        fileName: "a.txt",
        contentType: "text/plain",
        base64: "",
      })
    ).toThrow();
  });
  it("accepts exactly 12 MiB but rejects larger data before upload", () => {
    expect(
      validateUpload(
        input("a.txt", "text/plain", Buffer.alloc(MAX_UPLOAD_BYTES, 65))
      ).bytes.length
    ).toBe(MAX_UPLOAD_BYTES);
    expect(() =>
      validateUpload(
        input("a.txt", "text/plain", Buffer.alloc(MAX_UPLOAD_BYTES + 1, 65))
      )
    ).toThrow("12 MiB");
  });
});
