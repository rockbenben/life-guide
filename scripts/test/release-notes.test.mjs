import { describe, it, expect } from "vitest";
import { hasWrittenNotes, fallbackReleaseBody } from "../release-notes.mjs";

describe("GitHub release notes", () => {
  it("distinguishes hand-written notes from empty and historical placeholder drafts", () => {
    for (const body of [undefined, null, "", "  \n ", "<!-- 待写 -->\n旧模板"]) {
      expect(hasWrittenNotes(body)).toBe(false);
    }
    expect(hasWrittenNotes("这一版加了什么。")).toBe(true);
  });
  it("builds an automatic fallback with version changes, downloads and standing notices", () => {
    const body = fallbackReleaseBody("  ## What's Changed\n- New feature  ");
    expect(body.startsWith("## What's Changed")).toBe(true);
    expect(body).toContain("Android");
    expect(body).toContain("SmartScreen");
    expect(body).toContain("SHA256SUMS");
    expect(body).toContain("AppImage");
    expect(body.endsWith("\n")).toBe(true);
  });
  it("still supplies actual download information if the generated change list is empty", () => {
    expect(fallbackReleaseBody("")).toContain("下载与安装");
  });
  it("fails closed on a malformed generated-notes response instead of publishing a placeholder", () => {
    expect(() => fallbackReleaseBody(undefined)).toThrow("invalid generated release notes");
    expect(() => fallbackReleaseBody({})).toThrow("invalid generated release notes");
  });
});
