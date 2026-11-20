/**
 * 同步配置跨设备迁移：把同步配置打成一个紧凑的配置串，换设备时粘贴导入。
 *
 * **注意**：配置串里包含网盘密码 / GitHub Token 与同步口令，
 * 只能通过你自己的可信通道（如个人备忘、局域网剪贴板）临时传递，用完即删。
 */
import type { SyncKind, SyncPreferences } from "../data/sync.ts";

const PREFIX = "lg-sync:v1:";

interface SharePayload {
  v: 1;
  kind: SyncKind;
  passphrase: string;
  serverUrl: string;
  user?: string;
  password?: string;
  token?: string;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
  const binary = atob(base64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** 把当前选中的同步落点与口令编成一条可粘贴的配置串。 */
export function encodeSyncShare(prefs: SyncPreferences): string {
  const kind = prefs.kind;
  const payload: SharePayload = {
    v: 1,
    kind,
    passphrase: prefs.passphrase,
    serverUrl: prefs.destinations[kind].serverUrl.trim(),
  };
  if (kind === "webdav") {
    payload.user = prefs.destinations.webdav.user.trim();
    payload.password = prefs.destinations.webdav.password;
  } else if (kind === "github") {
    payload.token = prefs.destinations.github.token.trim();
  } else {
    payload.token = (prefs.destinations.http.token ?? "").trim();
  }
  return PREFIX + toBase64Url(JSON.stringify(payload));
}

/**
 * 解析配置串，并合并进现有的 SyncPreferences（保留其他落点的已填信息）。
 * 格式不对时抛带人话的 Error。
 */
export function decodeSyncShare(
  raw: string,
  base: SyncPreferences,
): SyncPreferences {
  const trimmed = raw.trim();
  if (!trimmed.startsWith(PREFIX)) {
    throw new Error("配置串格式不对：应以 lg-sync:v1: 开头。");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(fromBase64Url(trimmed.slice(PREFIX.length)));
  } catch {
    throw new Error("配置串已损坏或未复制完整，请重新复制。");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("配置串内容无效。");
  }
  const data = parsed as Partial<SharePayload>;
  if (data.v !== 1) {
    throw new Error("不支持的配置串版本，请先更新应用。");
  }
  if (data.kind !== "webdav" && data.kind !== "github" && data.kind !== "http") {
    throw new Error("配置串里的同步类型无法识别。");
  }
  if (typeof data.serverUrl !== "string" || typeof data.passphrase !== "string") {
    throw new Error("配置串缺少地址或同步口令。");
  }

  const next: SyncPreferences = {
    enabled: true,
    kind: data.kind,
    passphrase: data.passphrase,
    destinations: {
      webdav: { ...base.destinations.webdav },
      github: { ...base.destinations.github },
      http: { ...base.destinations.http },
    },
  };
  if (data.kind === "webdav") {
    next.destinations.webdav = {
      serverUrl: data.serverUrl,
      user: typeof data.user === "string" ? data.user : "",
      password: typeof data.password === "string" ? data.password : "",
    };
  } else if (data.kind === "github") {
    next.destinations.github = {
      serverUrl: data.serverUrl,
      token: typeof data.token === "string" ? data.token : "",
    };
  } else {
    next.destinations.http = {
      serverUrl: data.serverUrl,
      token: typeof data.token === "string" ? data.token : "",
    };
  }
  return next;
}
