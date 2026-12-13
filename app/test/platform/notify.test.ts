/**
 * 手机端排程的形状（platform/notify.ts 的 nativeNotifications）。
 *
 * 这一层单元测试验不了「系统真的响了」—— 那要真机。但**排出来的东西对不对**
 * 可以在这里钉住：Android 模拟器上实测出过两个问题，都是这里能看出来的：
 *
 *   1. 通知 id 撞了 —— 系统按 id 存通知，后一条把前一条顶掉
 *      （早晨一周五条占了 id 1–5，晚间那条每日提醒占了 id 2，早晨周二那条就没了）；
 *   2. 不给 second，系统把「排程那一刻的秒数」带进去 —— 07:00 的提醒变成 07:00:46。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { nativeNotifications, onReminderClick, schedule, showNow } from "../../src/platform/notify.ts";
import type { Reminder, ReminderSpec } from "../../src/domain/reminders.ts";

function spec(rule: Partial<Reminder>, index = 0): ReminderSpec {
  const r: Reminder = {
    id: "r",
    cardId: null,
    label: "早晨",
    mode: "daily",
    time: "07:00",
    slot: "morning",
    on: true,
    ...rule,
  };
  // at 要跟规则的时刻一致：平台层拿它当「这一条该响的那一次」
  const [h, m] = r.time.split(":").map(Number);
  return {
    id: r.id,
    at: new Date(2026, 9, 22, h, m, 0, 0).toISOString(),
    title: "生活指南 · 早晨",
    body: "该做 3 件",
    rule: r,
    after: [],
  };
}

describe("手机端的排程形状", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 22));
  });
  afterEach(() => vi.useRealTimers());

  it("每天：一条，时刻到秒，重复", () => {
    const list = nativeNotifications(spec({ mode: "daily", time: "07:00" }), 0);
    expect(list).toHaveLength(1);
    expect(list[0].schedule).toEqual({
      on: { hour: 7, minute: 0, second: 0 },
      repeats: true,
    });
  });

  it("每周：一天一条，系统的星期从周日开始数", () => {
    const list = nativeNotifications(spec({ mode: "weekly", days: [0, 2, 5], time: "21:00" }), 0);
    expect(list).toHaveLength(3);
    expect(list.map((n) => n.schedule.on?.weekday)).toEqual([1, 3, 6]);
    expect(list.every((n) => n.schedule.repeats === true)).toBe(true);
  });

  it("每隔 N 天：系统没有这种规则，排成一条条的一次性通知", () => {
    const list = nativeNotifications(
      spec({ mode: "interval", everyDays: 2, date: "2026-10-22", time: "08:00" }),
      0,
    );
    expect(list.length).toBeGreaterThan(1);
    expect(list.every((n) => n.schedule.at instanceof Date)).toBe(true);
    expect(list.every((n) => n.schedule.repeats !== true)).toBe(true);
  });

  it("就一次：一条，带准确时刻", () => {
    const reminder = spec({ mode: "once", date: "2026-12-01", time: "09:30" });
    const list = nativeNotifications(reminder, 0);
    expect(list).toHaveLength(1);
    const at = list[0].schedule.at as Date;
    expect(at.getFullYear()).toBe(2026);
    expect(at.getMonth()).toBe(11);
    expect(at.getDate()).toBe(1);
    expect(at.getHours()).toBe(9);
    expect(at.getMinutes()).toBe(30);
    expect(at.getSeconds()).toBe(0);
    vi.setSystemTime(at);
    expect(nativeNotifications(reminder, 0)).toEqual([]);
  });

  it("通知 id 互不重叠（撞了就是后一条把前一条顶掉）", () => {
    // 早晨：一周五条；晚间：每天一条；卡上那条：每天一条
    const all = [
      ...nativeNotifications(spec({ mode: "weekly", days: [1, 2, 3, 4, 5] }), 0),
      ...nativeNotifications(spec({ id: "e", label: "晚间", time: "21:00" }), 1),
      ...nativeNotifications(spec({ id: "c", cardId: "a", label: "光照建议" }), 2),
    ];
    const ids = all.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(all).toHaveLength(7);
  });

  /**
   * 「今天不做」的那一次：系统的重复规则用不了。
   *
   * 系统的「每天 08:00」一旦排上，今天 08:00 就会响 —— 表达不了「今天不算」。
   * 所以被跳过的那一次要退成一串一次性通知：今天不响，明天起照常。
   */
  it("被「今天不做」跳过的这一次：退成一串一次性通知，不排系统的每日重复", () => {
    const s = spec({ mode: "daily", time: "08:00" });
    const skipped: ReminderSpec = {
      ...s,
      // domain 已经把这次顺延到明天，并标出「这一次是被跳过的」
      at: new Date(2026, 9, 23, 8, 0, 0).toISOString(),
      firstSkipped: true,
    };
    const list = nativeNotifications(skipped, 0);
    expect(list.length).toBeGreaterThan(1);
    // 不是 repeats —— 那条系统重复今天照样会响
    expect(list.every((n) => n.schedule.repeats !== true)).toBe(true);
    expect(list.every((n) => n.schedule.at instanceof Date)).toBe(true);
    // 第一次是明天 08:00，今天不响
    const first = list[0].schedule.at as Date;
    expect(first.getDate()).toBe(23);
    expect(first.getHours()).toBe(8);
    // 往后每天一次
    const second = list[1].schedule.at as Date;
    expect(second.getDate()).toBe(24);
    expect(second.getHours()).toBe(8);
  });

  it("没有被跳过时：照旧排系统的每日重复", () => {
    const list = nativeNotifications(spec({ mode: "daily", time: "08:00" }), 0);
    expect(list[0].schedule).toEqual({
      on: { hour: 8, minute: 0, second: 0 },
      repeats: true,
    });
  });
});

/**
 * 手机端：没允许通知就不排程。
 *
 * 插件的 `schedule()` 自己会弹系统的通知授权页（LocalNotificationsPlugin.kt：
 * `if (shouldRequestNotificationPermission()) requestPermissionForAlias(...)`）——
 * App 一启动就排程的话，用户还没看见界面就被那张系统对话框盖住。
 * 授权页只能由用户自己点的入口去跳，所以没允许就不排。
 */
describe("手机端排程：通知权限", () => {
  afterEach(() => vi.unstubAllGlobals());

  function mockNative(display: string, checkExact = async () => ({ exact_alarm: "denied" })) {
    const calls = { schedule: 0, exact: undefined as boolean | undefined };
    vi.stubGlobal("window", {
      Capacitor: {
        isNativePlatform: () => true,
        Plugins: {
          LocalNotifications: {
            checkPermissions: async () => ({ display }),
            requestPermissions: async () => ({ display: "granted" }),
            getPending: async () => ({ notifications: [] }),
            cancel: async () => {},
            schedule: async (opts: { notifications: { isExactNotification?: boolean }[] }) => {
              calls.schedule++;
              calls.exact = opts.notifications[0]?.isExactNotification;
            },
            checkExactNotificationSetting: checkExact,
          },
        },
      },
    });
    return calls;
  }

  it("没允许通知：一次都不排（免得插件替我们弹那张系统授权页）", async () => {
    const calls = mockNative("prompt");
    await schedule([spec({})]);
    expect(calls.schedule).toBe(0);
  });

  it.each(["prompt", "denied", "granted"])("计时结束时遵守现有通知权限 %s", async (display) => {
    const calls = mockNative(display);
    await showNow("计时结束", "时间到");
    expect(calls.schedule).toBe(display === "granted" ? 1 : 0);
  });

  it("精确闹钟状态读取失败时，计时结束仍能用普通通知", async () => {
    const calls = mockNative("granted", async () => { throw new Error("系统暂时不可用"); });
    await showNow("计时结束", "时间到");
    expect(calls.exact).toBe(false);
  });

  it("允许了才排，而且精确与否仍由用户有没有允许精确闹钟决定", async () => {
    const calls = mockNative("granted");
    await schedule([spec({})]);
    expect(calls.schedule).toBe(1);
    // 没给精确闹钟授权 → 按不精确排（提醒照样响，只是可能晚几分钟）
    expect(calls.exact).toBe(false);
  });
});

/**
 * 手机端点通知 → 直达卡片：这块最容易漏的是「注册句柄的形状」。
 *
 * Capacitor 的原生注入层（Android 的 JSExport / iOS 的 JSExport.swift）把
 * `Capacitor.Plugins.LocalNotifications.addListener` 直接接到 `Capacitor.addListener` 上，
 * 后者**同步**返回 `{ remove }`；只有 import 了 @capacitor/core 的插件代理才返回 Promise。
 * 这个 App 故意不 import（PWA 包体），所以拿到的就是同步句柄。
 */
describe("手机端：点通知的回调注册", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("原生注入的同步句柄也能注册、回调、退订（不能当 Promise 用）", async () => {
    const listeners: ((action: unknown) => void)[] = [];
    const removed: string[] = [];
    vi.stubGlobal("window", {
      Capacitor: {
        isNativePlatform: () => true,
        Plugins: {
          LocalNotifications: {
            addListener: (event: string, callback: (action: unknown) => void) => {
              listeners.push(callback);
              return { remove: async () => { removed.push(event); } };
            },
          },
        },
      },
    });

    const targets: unknown[] = [];
    const off = onReminderClick((target) => targets.push(target));

    expect(listeners).toHaveLength(1);
    listeners[0]({ notification: { extra: { reminderId: "card:a", slot: "morning" } } });
    expect(targets).toEqual([{ id: "card:a", slot: "morning", cardId: undefined }]);

    off();
    expect(removed).toEqual(["localNotificationActionPerformed"]);
  });

  it("被 @capacitor/core 包装成 Promise 的句柄也认（两种形状都要能退订）", async () => {
    const removed: string[] = [];
    vi.stubGlobal("window", {
      Capacitor: {
        isNativePlatform: () => true,
        Plugins: {
          LocalNotifications: {
            addListener: () =>
              Promise.resolve({ remove: async () => { removed.push("promise"); } }),
          },
        },
      },
    });

    const off = onReminderClick(() => {});
    await Promise.resolve();
    await Promise.resolve();
    off();
    expect(removed).toEqual(["promise"]);
  });
});

