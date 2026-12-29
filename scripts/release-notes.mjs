/** Keep hand-written GitHub draft notes; only generate a fallback for empty drafts. */
import { STANDING_NOTICES } from "./release-notices.mjs";

export function hasWrittenNotes(body) {
  return typeof body === "string" && body.trim().length > 0 && !body.includes("<!-- 待写 -->");
}

export function fallbackReleaseBody(generatedBody) {
  if (typeof generatedBody !== "string") throw new Error("GitHub returned invalid generated release notes");
  const downloads = `### 下载与安装

- Windows x64 / ARM64：同一 NSIS 安装器；免安装版按架构选择。
- macOS Intel / Apple Silicon：选择对应 DMG；手动更新。
- Linux x64 / ARM64：选择对应 AppImage、DEB 或 RPM；AppImage 需设为可执行。
- Android：下载 APK。
- 使用 SHA256SUMS 校验下载文件。`;
  return [generatedBody.trim(), downloads, STANDING_NOTICES].filter(Boolean).join("\n\n") + "\n";
}
