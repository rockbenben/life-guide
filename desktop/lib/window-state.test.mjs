/**
 * 窗口状态记忆的测试（node --test）。
 *
 * 假窗口 + 内存 store：不需要 Electron，也不需要真的拖窗口。
 */
import { test } from "node:test";
import { EventEmitter } from "node:events";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStore } from "./store.mjs";

import { createWindowStateKeeper, DEFAULT_BOUNDS, restoreWindowBounds, revealWindow, windowTrayTooltip, createWindowCloseHandler } from "./window-state.mjs";

test("显式唤回同一个窗口，先还原、再显示和聚焦", () => {
  const actions = [];
  const win = {
    isDestroyed: () => false,
    isMinimized: () => true,
    isVisible: () => false,
    restore: () => actions.push("restore"),
    show: () => actions.push("show"),
    focus: () => actions.push("focus"),
  };
  assert.equal(revealWindow(win), true);
  assert.deepEqual(actions, ["restore", "show", "focus"]);
  assert.equal(revealWindow(null), false);
  assert.equal(revealWindow({ isDestroyed: () => true }), false);
});

test("只在成功注册全局快捷键后提示快捷键", () => {
  assert.equal(windowTrayTooltip("生活指南", false), "生活指南");
  assert.match(windowTrayTooltip("生活指南", true), /Alt\+Shift\+L/);
});

function memStore(init = {}) {
  const data = { ...init };
  return {
    get: (k, fb) => (data[k] !== undefined ? data[k] : fb),
    set: (k, v) => {
      data[k] = v;
    },
    raw: () => data,
  };
}

function fakeWindow({ bounds = { x: 10, y: 20, width: 900, height: 700 }, maximized = false } = {}) {
  const handlers = {};
  return {
    bounds,
    maximized,
    maximizeCalled: false,
    on(ev, fn) {
      handlers[ev] = handlers[ev] || [];
      handlers[ev].push(fn);
    },
    _fire(ev) {
      for (const fn of handlers[ev] || []) fn();
    },
    isMinimized() { return Boolean(this.minimized); },
    isMaximized: () => maximized,
    getBounds: () => bounds,
    getNormalBounds: () => bounds,
    maximize() {
      this.maximizeCalled = true;
    },
  };
}

test("窗口状态损坏后按默认启动，后续移动窗口也不覆盖原件", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "life-guide-window-"));
  const file = join(dir, "window-state.json");
  t.after(() => { rmSync(file, { force: true }); rmdirSync(dir); });
  const store = createStore(dir);
  const win = fakeWindow();
  for (const original of ["null", "[]", "{ incomplete"]) {
    writeFileSync(file, original);
    const keeper = createWindowStateKeeper(store);
    assert.deepEqual(keeper.saved, DEFAULT_BOUNDS);
    keeper.track(win)();
    assert.equal(readFileSync(file, "utf8"), original);
  }
  // 文件确实不存在才应创建；能继续保存，另一次打开能读回。
  rmSync(file);
  createWindowStateKeeper(store).track(win)();
  assert.equal(createStore(dir).get("windowState").width, 900);
  store.set("windowState", { ...win.bounds, width: 920 });
  assert.equal(createStore(dir).get("windowState").width, 920);
});

test("没存过时用默认尺寸", () => {
  const saved = createWindowStateKeeper(memStore()).saved;
  assert.equal(saved.width, DEFAULT_BOUNDS.width);
  assert.equal(saved.height, DEFAULT_BOUNDS.height);
});

test("副屏仍连接时保留负坐标，拔掉副屏后按原尺寸重新定位", () => {
  const main = { x: 0, y: 0, width: 1920, height: 1040 };
  const secondary = { x: -1920, y: 0, width: 1920, height: 1040 };
  const saved = { x: -1700, y: 80, width: 900, height: 700 };
  assert.deepEqual(restoreWindowBounds(saved, [main, secondary]), saved);
  assert.deepEqual(restoreWindowBounds(saved, [main]), { width: 900, height: 700 });
  assert.deepEqual(restoreWindowBounds({ ...saved, x: 90, y: -150 }, [main]), {
    x: 90, y: 0, width: 900, height: 700,
  });
});

test("显示器工作区缩小后，仍在屏幕上的旧窗口夹进可用区域", () => {
  const saved = { x: 1000, y: 500, width: 1400, height: 900 };
  const area = { x: 0, y: 0, width: 1280, height: 720 };
  assert.deepEqual(restoreWindowBounds(saved, [area]), {
    x: 0, y: 0, width: 1280, height: 720,
  });
});

test("拔掉副屏后按主屏工作区限制大窗口尺寸，空或无效状态也能启动", () => {
  const area = { x: 0, y: 0, width: 1024, height: 768 };
  for (const saved of [{ x: -3000, y: 0, width: 1400, height: 900 }, null,
    { width: -1, height: "860" }]) {
    assert.deepEqual(restoreWindowBounds(saved, [area]), { width: 1024, height: 768 });
  }
});

test("最小化期间的 move/resize 不会覆盖之前正常窗口的边界", () => {
  const original = { x: 30, y: 50, width: 1000, height: 750, maximized: true };
  const store = memStore({ windowState: original });
  const win = fakeWindow();
  createWindowStateKeeper(store).track(win);
  win.minimized = true;
  win._fire("move");
  win._fire("resize");
  assert.deepEqual(store.raw().windowState, original);
});

test("改大小会存下来", () => {
  const store = memStore();
  const win = fakeWindow();
  createWindowStateKeeper(store).track(win);
  win._fire("resize");
  const s = store.raw().windowState;
  assert.equal(s.width, 900);
  assert.equal(s.height, 700);
  assert.equal(s.maximized, false);
});

test("最大化时记的是普通尺寸（不然下次开出来回不去）", () => {
  const store = memStore();
  const win = fakeWindow({ maximized: true });
  createWindowStateKeeper(store).track(win);
  win._fire("resize");
  const s = store.raw().windowState;
  assert.equal(s.maximized, true);
  assert.equal(s.width, 900); // 不是 undefined
});

test("存过「最大化」的话，下次开出来就是最大化", () => {
  const win = fakeWindow();
  const keeper = createWindowStateKeeper(
    memStore({ windowState: { width: 800, height: 600, maximized: true } }),
  );
  keeper.track(win);
  assert.equal(win.maximizeCalled, true);
});


test("close-to-tray does not intercept native app quit (including updater restart)", () => {
  const app = new EventEmitter();
  let hidden = 0, prevented = 0;
  const win = { hide: () => { hidden += 1; } };
  const event = { preventDefault: () => { prevented += 1; } };
  const close = createWindowCloseHandler(app, { isDev: false, hasTray: () => true });
  close(win, event);
  assert.deepEqual([hidden, prevented], [1, 1]);

  // electron-updater calls app.quit() after launching the installer. The same
  // event also covers the OS/macOS quit commands, unlike the tray click alone.
  app.emit("before-quit");
  close(win, event);
  assert.deepEqual([hidden, prevented], [1, 1]);
});

test("development mode or a missing tray permits closing the window", () => {
  for (const options of [
    { isDev: true, hasTray: () => true },
    { isDev: false, hasTray: () => false },
  ]) {
    const close = createWindowCloseHandler(new EventEmitter(), options);
    close({ hide: () => assert.fail("unexpected hide") },
      { preventDefault: () => assert.fail("unexpected close prevention") });
  }
});
