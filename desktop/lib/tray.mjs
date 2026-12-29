/**
 * 托盘：窗口关掉之后 App 还活着，提醒才响得出来。
 *
 * 没有托盘的话，关掉窗口 = 进程退出 = 提醒跟着没了 ——
 * 那「窗口关了也响」就只是句空话（AGENTS.md §4.2 承诺过这件事）。
 *
 * 坑：Tray 必须留着一个变量持有它 —— 被 GC 掉的 Tray 图标会消失（Electron 老坑）。
 */
import { Menu, Tray, nativeImage } from "electron";
import { revealWindow, windowTrayTooltip } from "./window-state.mjs";

/**
 * @param {{
 *   app: any,
 *   getWindow: () => any,
 *   iconPath: string,
 *   shortcutAvailable?: boolean,
 *   onAction?: (action: { type: "slot" | "tab" | "sync", value?: string }) => void,
 * }} deps
 */
export function setupTray({ app, getWindow, iconPath, shortcutAvailable = false, onAction }) {
  const tray = new Tray(nativeImage.createFromPath(iconPath));
  let summaryLabel = "生活指南";

  const show = () => revealWindow(getWindow());

  const trigger = (action, bringToFront = true) => {
    if (bringToFront) show();
    onAction?.(action);
  };

  const rebuildMenu = () => {
    tray.setToolTip(windowTrayTooltip(summaryLabel, shortcutAvailable));
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: summaryLabel, enabled: false },
        { type: "separator" },
        { label: "打开今天", click: () => trigger({ type: "tab", value: "today" }) },
        { label: "早晨清单", click: () => trigger({ type: "slot", value: "morning" }) },
        { label: "日间清单", click: () => trigger({ type: "slot", value: "daytime" }) },
        { label: "晚间清单", click: () => trigger({ type: "slot", value: "evening" }) },
        { label: "打开手册", click: () => trigger({ type: "tab", value: "manual" }) },
        { type: "separator" },
        { label: "立即同步", click: () => trigger({ type: "sync" }, false) },
        { type: "separator" },
        // 菜单栏撤了之后，这两件事挪到托盘里 —— 否则就真没地方了
        {
          label: "重新加载",
          click: () => {
            const win = getWindow();
            if (win && !win.isDestroyed()) win.webContents.reload();
          },
        },
        {
          label: "开发者工具",
          click: () => {
            const win = getWindow();
            if (win && !win.isDestroyed()) win.webContents.toggleDevTools();
          },
        },
        { type: "separator" },
        {
          label: "退出",
          click: () => {
            app.isQuitting = true;
            app.quit();
          },
        },
      ]),
    );
  };

  rebuildMenu();
  tray.on("click", show);

  return {
    tray,
    updateSummary(summary) {
      if (!summary || typeof summary !== "object") return;
      const remaining = Number(summary.remaining);
      const slotLabel = typeof summary.slotLabel === "string" ? summary.slotLabel : "今天";
      summaryLabel = Number.isFinite(remaining)
        ? remaining > 0
          ? `生活指南 · ${slotLabel}剩 ${remaining} 件`
          : `生活指南 · ${slotLabel}已全部完成`
        : "生活指南";
      rebuildMenu();
    },
  };
}
