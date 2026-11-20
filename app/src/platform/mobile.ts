/**
 * 手机端顺手度辅助：轻触觉反馈、硬件返回键接管、按需检查新版本。
 *
 * 全部是渐进增强：浏览器或桌面端缺少对应能力时静默退化，不影响主流程。
 */

interface CapacitorAppPlugin {
  addListener?(
    eventName: "backButton",
    listenerFunc: (event: { canGoBack: boolean }) => void,
  ): Promise<{ remove: () => Promise<void> }>;
  exitApp?(): Promise<void>;
}

function capApp(): CapacitorAppPlugin | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as {
    Capacitor?: { Plugins?: { App?: CapacitorAppPlugin } };
  };
  return w.Capacitor?.Plugins?.App;
}

/** 盖章时的轻微震动反馈（支持 navigator.vibrate 的 Android 设备生效）。 */
export function triggerHaptic(ms = 12): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  } catch {
    // 忽略被系统策略拦下的震动
  }
}

/**
 * 监听 Android 硬件返回键。
 *
 * handler 返回 true 表示应用已自行消费这次返回（如收起卡片、回目录）；
 * 返回 false 时按默认逻辑退出或后退。
 */
export function listenNativeBackButton(handler: () => boolean): () => void {
  const plugin = capApp();
  if (!plugin?.addListener) return () => {};
  let disposed = false;
  let removeFn: (() => Promise<void>) | null = null;
  void plugin
    .addListener("backButton", () => {
      if (handler()) return;
      void plugin.exitApp?.();
    })
    .then((handle) => {
      if (disposed) void handle.remove();
      else removeFn = handle.remove;
    })
    .catch(() => {});
  return () => {
    disposed = true;
    if (removeFn) void removeFn();
  };
}

export interface ReleaseCheckResult {
  ok: boolean;
  upToDate?: boolean;
  latestVersion?: string;
  releaseUrl?: string;
  apkUrl?: string;
  message: string;
}

/** 比较 semver（如 0.6.0 vs 0.7.0），a > b 返回正数。 */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) =>
    v
      .replace(/^v/i, "")
      .split("-")[0]
      .split(".")
      .map((n) => Number.parseInt(n, 10) || 0);
  const pa = parse(a);
  const pb = parse(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

const LATEST_RELEASE_API =
  "https://api.github.com/repos/rockbenben/life-guide/releases/latest";

/** 按需检查 GitHub Releases 最新版本（仅在用户主动点击时调用）。 */
export async function checkLatestRelease(
  currentVersion: string,
  fetcher: typeof fetch = fetch,
): Promise<ReleaseCheckResult> {
  try {
    const res = await fetcher(LATEST_RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) {
      return { ok: false, message: `检查更新失败（HTTP ${res.status}）。` };
    }
    const data = (await res.json()) as {
      tag_name?: string;
      html_url?: string;
      assets?: { name?: string; browser_download_url?: string }[];
    };
    const latest = (data.tag_name ?? "").replace(/^v/i, "").trim();
    if (!latest) {
      return { ok: false, message: "没有读到最新版本号。" };
    }
    const releaseUrl =
      data.html_url || "https://github.com/rockbenben/life-guide/releases/latest";
    const apk = (data.assets ?? []).find((a) =>
      (a.name ?? "").toLowerCase().endsWith(".apk"),
    )?.browser_download_url;
    if (compareVersions(latest, currentVersion) > 0) {
      return {
        ok: true,
        upToDate: false,
        latestVersion: latest,
        releaseUrl,
        apkUrl: apk,
        message: `发现新版本 v${latest}（当前 v${currentVersion}）。`,
      };
    }
    return {
      ok: true,
      upToDate: true,
      latestVersion: latest,
      releaseUrl,
      apkUrl: apk,
      message: `当前已是最新版本（v${currentVersion}）。`,
    };
  } catch {
    return { ok: false, message: "连不上 GitHub，请稍后再试。" };
  }
}
