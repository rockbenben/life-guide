import { describe, expect, it } from "vitest";

import { decodeSyncShare, encodeSyncShare } from "../../src/domain/sync-share.ts";
import type { SyncPreferences } from "../../src/data/sync.ts";

const basePrefs: SyncPreferences = {
  enabled: false,
  kind: "webdav",
  passphrase: "",
  destinations: {
    webdav: { serverUrl: "", user: "", password: "" },
    github: { serverUrl: "", token: "" },
    http: { serverUrl: "", token: "" },
  },
};

describe("sync-share 跨设备配置串", () => {
  it("WebDAV 配置含中文口令可无损编解码", () => {
    const src: SyncPreferences = {
      ...basePrefs,
      enabled: true,
      kind: "webdav",
      passphrase: "每天早起晒太阳十分钟",
      destinations: {
        ...basePrefs.destinations,
        webdav: {
          serverUrl: "https://dav.jianguoyun.com/dav/",
          user: "me@example.com",
          password: "app-password-123",
        },
      },
    };
    const code = encodeSyncShare(src);
    expect(code.startsWith("lg-sync:v1:")).toBe(true);

    const decoded = decodeSyncShare(code, basePrefs);
    expect(decoded.enabled).toBe(true);
    expect(decoded.kind).toBe("webdav");
    expect(decoded.passphrase).toBe("每天早起晒太阳十分钟");
    expect(decoded.destinations.webdav).toEqual({
      serverUrl: "https://dav.jianguoyun.com/dav/",
      user: "me@example.com",
      password: "app-password-123",
    });
  });

  it("GitHub 配置导入时保留已有其他落点配置", () => {
    const existing: SyncPreferences = {
      ...basePrefs,
      destinations: {
        ...basePrefs.destinations,
        webdav: { serverUrl: "http://192.168.1.9:5006/dav/", user: "nas", password: "pw" },
      },
    };
    const src: SyncPreferences = {
      ...basePrefs,
      enabled: true,
      kind: "github",
      passphrase: "my-secret-passphrase",
      destinations: {
        ...basePrefs.destinations,
        github: { serverUrl: "rockbenben/life-data", token: "ghp_test123" },
      },
    };
    const decoded = decodeSyncShare(encodeSyncShare(src), existing);
    expect(decoded.kind).toBe("github");
    expect(decoded.destinations.github).toEqual({
      serverUrl: "rockbenben/life-data",
      token: "ghp_test123",
    });
    expect(decoded.destinations.webdav.serverUrl).toBe("http://192.168.1.9:5006/dav/");
  });

  it("非法配置串给出可读错误", () => {
    expect(() => decodeSyncShare("hello", basePrefs)).toThrow(/lg-sync:v1:/);
    expect(() => decodeSyncShare("lg-sync:v1:!!!not-base64!!!", basePrefs)).toThrow(/损坏/);
  });
});
