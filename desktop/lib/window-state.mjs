/**
 * 记住窗口上次的样子（大小、位置、是否最大化）。
 *
 * 纯逻辑：不 import electron（win 由外面传进来），所以能在 node --test 里跑。
 */
export const DEFAULT_BOUNDS = { width: 1180, height: 860 };
export const MINIMUM_BOUNDS = { width: 480, height: 520 };

/** 所有显式打开入口复用同一个窗口，避免在恢复最小化之前尝试激活。 */
export function revealWindow(win) {
  if (!win || win.isDestroyed()) return false;
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.show();
  win.focus();
  return true;
}

/**
 * A window close may hide to tray, but an application quit must really exit.
 * electron-updater and native quit commands call app.quit(), without visiting
 * our tray/menu handlers. Observe before-quit before Electron closes windows.
 */
export function createWindowCloseHandler(app, { isDev, hasTray }) {
  app.on("before-quit", () => { app.isQuitting = true; });
  return (win, event) => {
    if (!isDev && !app.isQuitting && hasTray()) {
      event.preventDefault();
      win.hide();
    }
  };
}

export function windowTrayTooltip(summary, shortcutAvailable) {
  return shortcutAvailable ? `${summary}（Alt+Shift+L 呼出）` : summary;
}

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const size = (value, fallback, min, max = Infinity) =>
  clamp(Number.isSafeInteger(value) && value > 0 ? value : fallback, min, Math.max(min, max));

export function restoreWindowBounds(saved, workAreas) {
  const { x, y } = saved ?? {};
  const width = size(saved?.width, DEFAULT_BOUNDS.width, MINIMUM_BOUNDS.width);
  const height = size(saved?.height, DEFAULT_BOUNDS.height, MINIMUM_BOUNDS.height);
  // 有窗口跨过屏幕边界时，选择可见面积最大的屏幕，而不是仅看左上角。
  let target = null;
  let largestOverlap = 0;
  if (Number.isSafeInteger(x) && Number.isSafeInteger(y)) {
    for (const area of workAreas) {
      const overlapX = Math.max(0, Math.min(x + width, area.x + area.width) - Math.max(x, area.x));
      const overlapY = Math.max(0, Math.min(y + height, area.y + area.height) - Math.max(y, area.y));
      const overlap = overlapX * overlapY;
      if (overlap > largestOverlap) {
        target = area;
        largestOverlap = overlap;
      }
    }
  }

  // 拔掉副屏后，以主屏的工作区限制尺寸，位置交给 Electron。
  const area = target ?? workAreas[0];
  const fitted = {
    width: size(width, DEFAULT_BOUNDS.width, MINIMUM_BOUNDS.width, area?.width),
    height: size(height, DEFAULT_BOUNDS.height, MINIMUM_BOUNDS.height, area?.height),
  };
  if (!target) return fitted;

  return {
    ...fitted,
    x: clamp(x, target.x, target.x + target.width - fitted.width),
    y: clamp(y, target.y, target.y + target.height - fitted.height),
  };
}

/**
 * @param {{get: (key: string, fallback: any) => any, set: (key: string, value: any) => void}} store
 */
export function createWindowStateKeeper(store) {
  const saved = store.get("windowState", null) ?? { ...DEFAULT_BOUNDS };

  function track(win) {
    let last = null;
    const save = () => {
      if (win.isMinimized()) return;
      const maximized = win.isMaximized();
      // 最大化时记的是**普通状态**的尺寸：否则下次开出来就是全屏大小，
      // 再也回不去原来的样子了
      const bounds = maximized ? win.getNormalBounds?.() ?? saved : win.getBounds();
      const next = {
        x: bounds.x,
        y: bounds.y,
        width: bounds.width || saved.width || DEFAULT_BOUNDS.width,
        height: bounds.height || saved.height || DEFAULT_BOUNDS.height,
        maximized,
      };
      // 拖一次窗口会连着来几十个 move 事件 —— 位置没变就别写盘
      if (
        last &&
        last.x === next.x &&
        last.y === next.y &&
        last.width === next.width &&
        last.height === next.height &&
        last.maximized === next.maximized
      ) {
        return;
      }
      last = next;
      store.set("windowState", next);
    };
    win.on("resize", save);
    win.on("move", save);
    win.on("maximize", save);
    win.on("unmaximize", save);
    if (saved.maximized) win.maximize();
    return save;
  }

  return { saved, track };
}
