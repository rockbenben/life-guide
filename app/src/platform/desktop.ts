/**
 * 桌面端专属能力桥接（开机自启、托盘状态、托盘快捷操作）。
 *
 * 非桌面环境（浏览器 / 手机）一律安全退化为空操作，不抛错。
 */

export interface TraySummary {
  remaining: number;
  done: number;
  slotLabel: string;
}

export type TrayAction =
  | { type: "slot"; value: "morning" | "daytime" | "evening" }
  | { type: "tab"; value: "today" | "manual" | "settings" }
  | { type: "sync" };

interface DesktopExtraBridge {
  isDesktop?: boolean;
  getAutoStart?: () => Promise<{ supported: boolean; enabled: boolean }>;
  setAutoStart?: (enabled: boolean) => Promise<{ supported: boolean; enabled: boolean }>;
  setTraySummary?: (summary: TraySummary) => void;
  onTrayAction?: (cb: (action: TrayAction) => void) => () => void;
}

function bridge(): DesktopExtraBridge | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { lifeGuide?: DesktopExtraBridge }).lifeGuide;
}

export function isDesktopApp(): boolean {
  return !!bridge()?.isDesktop;
}

export async function getAutoStart(): Promise<{ supported: boolean; enabled: boolean }> {
  const b = bridge();
  if (!b?.getAutoStart) return { supported: false, enabled: false };
  try {
    return await b.getAutoStart();
  } catch {
    return { supported: false, enabled: false };
  }
}

export async function setAutoStart(
  enabled: boolean,
): Promise<{ supported: boolean; enabled: boolean }> {
  const b = bridge();
  if (!b?.setAutoStart) return { supported: false, enabled: false };
  try {
    return await b.setAutoStart(enabled);
  } catch {
    return { supported: false, enabled: false };
  }
}

export function setTraySummary(summary: TraySummary): void {
  bridge()?.setTraySummary?.(summary);
}

export function onTrayAction(cb: (action: TrayAction) => void): (() => void) | undefined {
  return bridge()?.onTrayAction?.(cb);
}
