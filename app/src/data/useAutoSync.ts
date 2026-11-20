/**
 * 自动同步：打开 App 时同步一次、回到前台时再同步一次、
 * 本地改动后 5 秒防抖推送一次，并提供顶栏手动同步与状态展示。
 *
 * **同步失败不许把 App 弄坏** —— 断网是常事（地铁里、电梯里），
 * 同步是锦上添花，App 本身该照常用。所以自动同步错误不弹窗打扰，
 * 顶栏状态点会安静标出异常，点一下可重试或去设置页看详情。
 */
import { useCallback, useEffect, useRef, useState } from "preact/hooks";

import { onLocalDataChanged } from "./db.ts";
import {
  createTransport,
  lastSyncAt,
  readSyncConfig,
  syncConfigProblem,
  syncNow,
} from "./sync.ts";

/** 两次定期/切前台自动同步之间的最小间隔。 */
const MIN_INTERVAL = 5 * 60 * 1000;
/** 失败之后的冷却时间。 */
const COOLDOWN = 5 * 60 * 1000;
/** 本地写入后的防抖推送延迟（既省流量，又能几秒内推到另一台设备）。 */
const PUSH_DEBOUNCE = 5 * 1000;

/** 上一次自动同步的时刻（会话内；换一次会话就重来）。 */
let lastRun = 0;
/** 失败之后的冷却到什么时候。 */
let coolingUntil = 0;

export type AutoSyncState = "idle" | "syncing" | "ok" | "error";

export interface AutoSyncStatus {
  enabled: boolean;
  state: AutoSyncState;
  message: string;
  triggerSync: () => Promise<void>;
  refreshEnabled: () => Promise<void>;
}

export function useAutoSync(
  ready: boolean,
  callbacks: {
    prepare: () => Promise<boolean>;
    onSynced: () => void;
  },
): AutoSyncStatus {
  const cb = useRef(callbacks);
  cb.current = callbacks;
  const runningRef = useRef(false);
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<AutoSyncState>("idle");
  const [message, setMessage] = useState("");

  const refreshEnabled = useCallback(async () => {
    try {
      const cfg = await readSyncConfig();
      setEnabled(cfg.enabled && !syncConfigProblem(cfg));
    } catch {
      setEnabled(false);
    }
  }, []);

  const runSyncCycle = useCallback(
    async (mode: "auto" | "push" | "manual"): Promise<void> => {
      if (runningRef.current) return;
      const now = Date.now();
      if (mode !== "manual") {
        if (now < coolingUntil) return;
        if (mode === "auto" && now - lastRun < MIN_INTERVAL) return;
      }
      runningRef.current = true;
      try {
        if (mode === "auto") {
          const lastAt = await lastSyncAt();
          if (lastAt && now - lastAt < MIN_INTERVAL) return;
        }
        const cfg = await readSyncConfig();
        const problem = syncConfigProblem(cfg);
        if (problem) {
          setEnabled(false);
          if (mode === "manual") {
            setState("error");
            setMessage(problem);
          }
          return;
        }
        setEnabled(true);
        lastRun = now;
        setState("syncing");
        setMessage("同步中…");
        if (!(await cb.current.prepare())) {
          coolingUntil = Date.now() + COOLDOWN;
          setState("error");
          setMessage("本地数据迁移未完成，暂未同步");
          return;
        }
        const report = await syncNow(createTransport(cfg), cfg);
        if (
          report.added ||
          report.updated ||
          report.removed ||
          report.settingsChanged
        ) {
          cb.current.onSynced();
        }
        if (!report.ok) {
          if (!report.busy) coolingUntil = Date.now() + COOLDOWN;
          setState("error");
          setMessage(report.message);
          return;
        }
        coolingUntil = 0;
        setState("ok");
        setMessage(report.message);
      } catch (err) {
        coolingUntil = Date.now() + COOLDOWN;
        setState("error");
        setMessage(err instanceof Error ? err.message : "同步失败");
      } finally {
        runningRef.current = false;
      }
    },
    [],
  );

  const triggerSync = useCallback(async () => {
    await runSyncCycle("manual");
  }, [runSyncCycle]);

  useEffect(() => {
    if (!ready) return;
    void refreshEnabled();
    void runSyncCycle("auto");

    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      void runSyncCycle("auto");
    }, MIN_INTERVAL);

    const onVisible = () => {
      if (typeof document === "undefined") return;
      if (document.visibilityState === "visible") void runSyncCycle("auto");
    };
    document.addEventListener("visibilitychange", onVisible);

    // 本地盖章 / 改清单 / 改习惯后，5 秒防抖推送一次，缩短双端切换延迟
    let pushTimer: ReturnType<typeof setTimeout> | null = null;
    const unsubLocal = onLocalDataChanged(() => {
      if (pushTimer) clearTimeout(pushTimer);
      pushTimer = setTimeout(() => {
        pushTimer = null;
        void runSyncCycle("push");
      }, PUSH_DEBOUNCE);
    });

    return () => {
      clearInterval(timer);
      if (pushTimer) clearTimeout(pushTimer);
      unsubLocal();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [ready, refreshEnabled, runSyncCycle]);

  return { enabled, state, message, triggerSync, refreshEnabled };
}
