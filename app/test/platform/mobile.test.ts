import { describe, expect, it } from "vitest";

import { checkLatestRelease, compareVersions } from "../../src/platform/mobile.ts";

describe("mobile 版本比较与按需更新检查", () => {
  it("正确比较 semver 版本号", () => {
    expect(compareVersions("0.7.0", "0.6.0")).toBeGreaterThan(0);
    expect(compareVersions("v1.0.0", "0.9.9")).toBeGreaterThan(0);
    expect(compareVersions("0.6.0", "0.6.0")).toBe(0);
    expect(compareVersions("0.5.9", "0.6.0")).toBeLessThan(0);
  });

  it("发现新版本时提取 APK 链接", async () => {
    const fakeFetch = (async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        tag_name: "v0.7.0",
        html_url: "https://github.com/rockbenben/life-guide/releases/tag/v0.7.0",
        assets: [
          { name: "LifeGuide-Setup-0.7.0.exe", browser_download_url: "https://example.com/setup.exe" },
          { name: "LifeGuide-0.7.0.apk", browser_download_url: "https://example.com/app.apk" },
        ],
      }),
    })) as unknown as typeof fetch;

    const res = await checkLatestRelease("0.6.0", fakeFetch);
    expect(res.ok).toBe(true);
    expect(res.upToDate).toBe(false);
    expect(res.latestVersion).toBe("0.7.0");
    expect(res.apkUrl).toBe("https://example.com/app.apk");
  });

  it("已是最新版时返回 upToDate=true", async () => {
    const fakeFetch = (async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        tag_name: "v0.6.0",
        html_url: "https://github.com/rockbenben/life-guide/releases/tag/v0.6.0",
        assets: [],
      }),
    })) as unknown as typeof fetch;

    const res = await checkLatestRelease("0.6.0", fakeFetch);
    expect(res.ok).toBe(true);
    expect(res.upToDate).toBe(true);
  });
});
