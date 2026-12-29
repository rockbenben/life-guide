/**
 * Create a draft release and upload assets without Actions artifact staging.
 * The historical filename is retained for workflow/script compatibility.
 * Prepare preserves a hand-written draft body. Build jobs use RELEASE_ID and preserve it on retries.
 * The release becomes latest after all platform checks succeed.
 */
import fs from "node:fs";
import path from "node:path";
import { fallbackReleaseBody, hasWrittenNotes } from "./release-notes.mjs";

const {REPO: repo, TAG: tag, GH_TOKEN: token, RELEASE_ID: releaseId} = process.env;
const directory = path.resolve(process.argv[2] ?? "dist");
if (!repo || !/^v\d+\.\d+\.\d+$/.test(tag ?? "") || !token) {
  throw new Error("需要 REPO、稳定 TAG 和 GH_TOKEN");
}

async function api(endpoint, options = {}) {
  const response = await fetch(`https://api.github.com/repos/${repo}${endpoint}`, {
    ...options,
    headers: {Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json",
      "Content-Type": "application/json", "X-GitHub-Api-Version": "2022-11-28", ...options.headers},
  });
  if (!response.ok) throw new Error(`${endpoint}: ${response.status} ${await response.text()}`);
  return response.status === 204 ? null : response.json();
}

let release;
if (releaseId) {
  release = await api(`/releases/${releaseId}`);
} else {
  for (let page = 1; ; page++) {
    const releases = await api(`/releases?per_page=100&page=${page}`);
    release = releases.find(item => item.tag_name === tag);
    if (release || releases.length < 100) break;
  }
  if (release && (!release.draft || release.prerelease)) {
    throw new Error(`${tag} 必须是尚未公开的稳定版草稿；请为新发布使用新版本`);
  }
  // Hand-written notes are prepared directly in GitHub (using the release-notes skill).
  // Never replace a non-empty draft body when preparing or retrying a release.
  if (!release || !hasWrittenNotes(release.body)) {
    const generated = await api("/releases/generate-notes", {
      method: "POST", body: JSON.stringify({tag_name: tag}),
    });
    const body = fallbackReleaseBody(generated.body);
    release = release
      ? await api(`/releases/${release.id}`, {method: "PATCH", body: JSON.stringify({body})})
      : await api("/releases", {method: "POST", body: JSON.stringify({
        tag_name: tag, name: `生活指南 ${tag}`, body, draft: true, prerelease: false,
      })});
  }
}
if (!release?.id || release.tag_name !== tag || !release.draft || release.prerelease) {
  throw new Error("上传目标必须是当前 tag 的发布草稿");
}
if (!fs.existsSync(directory)) throw new Error(`找不到目录 ${directory}`);
for (const name of fs.readdirSync(directory).sort()) {
  const file = path.join(directory, name);
  if (!fs.statSync(file).isFile()) continue;
  const existing = (release.assets ?? []).find(asset => asset.name === name);
  if (existing) await api(`/releases/assets/${existing.id}`, {method: "DELETE"});
  const data = fs.readFileSync(file);
  const uploaded = await fetch(`https://uploads.github.com/repos/${repo}/releases/${release.id}/assets?name=${encodeURIComponent(name)}`, {
    method: "POST", headers: {Authorization: `Bearer ${token}`, "Content-Type": "application/octet-stream", "Content-Length": String(data.length)}, body: data,
  });
  if (!uploaded.ok) throw new Error(`${name}: ${uploaded.status} ${await uploaded.text()}`);
  console.log(`Uploaded ${name}`);
}
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `release_id=${release.id}\n`);
console.log(`Draft release ${tag}, id ${release.id}`);
