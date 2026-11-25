/**
 * 提醒的设置：一张卡上「什么时候提醒我」。
 *
 * 用户问过「卡片在哪设置定时提醒」—— 就在卡上：展开后有一行「提醒」，
 * 点「设提醒」展开这一段。四种模式（每天 / 每周 / 隔几天 / 就一次）；
 * 新建时的默认模式由 Card 按这张卡的频率给，用户仍可改。
 *
 * 提醒存的是一条设置（IndexedDB 的 settings 表），平台怎么响是 notify.ts 的事。
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from "preact/hooks";

import {
  MODE_LABELS,
  WEEKDAY_LABELS,
  describeReminder,
  nextOccurrenceText,
  parseTime,
  type Reminder,
  type ReminderMode,
} from "../domain/reminders.ts";
import { dayOf, nextDay } from "../domain/day.ts";
import { status, type NotifyPermission } from "../platform/notify.ts";
import { RadioOptions } from "./RadioOptions.tsx";

const MODES: ReminderMode[] = ["daily", "weekly", "interval", "once"];
const MODE_OPTIONS = MODES.map((value) => ({ value, label: MODE_LABELS[value] }));
const MAX_INTERVAL_DAYS = 60;

function intervalMax(value: string, savedDays?: number): number {
  // 已保存的长间隔可以继续用，输入新间隔时按当前范围校验。
  return savedDays !== undefined && value === String(savedDays)
    ? Math.max(MAX_INTERVAL_DAYS, savedDays)
    : MAX_INTERVAL_DAYS;
}

function validIntervalDays(value: string, savedDays?: number): boolean {
  const days = Number(value);
  return Number.isInteger(days) && days >= 1 && days <= intervalMax(value, savedDays);
}

function IntervalDaysInput({
  value, savedDays, onInput, onCommit,
}: {
  value: string;
  savedDays?: number;
  onInput: (value: string) => void;
  onCommit?: (value: number) => void;
}) {
  const errorId = useId();
  const [invalid, setInvalid] = useState(false);

  return (
    <>
      <label class="lg-remrow2">
        <span>每隔</span>
        <input
          type="number"
          name="everyDays"
          required
          min="1"
          max={intervalMax(value, savedDays)}
          step="1"
          value={value}
          aria-label="每隔几天"
          aria-invalid={invalid ? "true" : undefined}
          aria-describedby={invalid ? errorId : undefined}
          onInput={({ currentTarget }) => {
            const input = currentTarget.value;
            if (validIntervalDays(input, savedDays)) setInvalid(false);
            onInput(input);
          }}
          onInvalid={() => setInvalid(true)}
          onBlur={({ currentTarget }) => {
            if (!onCommit) return;
            if (currentTarget.validity.valid && validIntervalDays(currentTarget.value, savedDays)) {
              if (currentTarget.valueAsNumber !== savedDays) onCommit(currentTarget.valueAsNumber);
            } else {
              setInvalid(true);
            }
          }}
        />
        <span>天</span>
      </label>
      {invalid ? <p id={errorId} class="lg-hint" role="status">请输入 1 到 60 之间的整数。</p> : null}
    </>
  );
}

/** 逻辑上的明天（一次性的默认）。04:00 前仍算前一天。 */
function tomorrow(): string {
  return nextDay(dayOf(Date.now()));
}

export interface ReminderEditorProps {
  /** 这张卡现在有没有提醒 */
  reminder?: Reminder;
  /** 新建时的默认值（时刻、名字、绑在哪张卡上、按频率给的模式） */
  defaults: {
    id: string;
    label: string;
    time: string;
    cardId: string | null;
    mode?: ReminderMode;
    days?: number[];
    everyDays?: number;
    date?: string;
  };
  /** 设备的通知权限：没允许时保存了也不会响，得在设置的那一刻就说 */
  notifyPermission?: NotifyPermission | null;
  onSave: (reminder: Reminder) => void | Promise<void>;
  onDelete: () => void | Promise<void>;
  onClose: () => void;
}

/** 通知没允许时的一句人话；已允许/还在查时不占位置。 */
function permissionHint(
  permission: NotifyPermission | null | undefined,
  pendingSave: boolean,
): string | null {
  if (!permission || permission === "granted") return null;
  if (permission === "unsupported") {
    return pendingSave
      ? "这个环境没有通知通道，保存后也不会响。"
      : "这个环境没有通知通道，提醒不会响。";
  }
  if (permission === "denied") {
    return pendingSave
      ? "通知被拒绝了 —— 保存后也不会响。到「设置」里看通知怎么开。"
      : "通知被拒绝了 —— 这个提醒不会响。到「设置」里看通知怎么开。";
  }
  return pendingSave
    ? "通知还没允许 —— 保存后也不会响。到「设置」里看通知怎么开。"
    : "通知还没允许 —— 这个提醒不会响。到「设置」里看通知怎么开。";
}

/** 编辑器：模式 + 时刻 + 各模式要的那些字段。 */
export function ReminderEditor({
  reminder,
  defaults,
  notifyPermission,
  onSave,
  onDelete,
  onClose,
}: ReminderEditorProps) {
  const unsavedHint = permissionHint(notifyPermission, true);
  const [mode, setMode] = useState<ReminderMode>(reminder?.mode ?? defaults.mode ?? "daily");
  const [time, setTime] = useState(reminder?.time ?? defaults.time);
  const [days, setDays] = useState<number[]>(
    reminder?.days ?? defaults.days ?? [1, 2, 3, 4, 5],
  );
  const [everyDays, setEveryDays] = useState(String(reminder?.everyDays ?? defaults.everyDays ?? 2));
  const [date, setDate] = useState(reminder?.date ?? defaults.date ?? tomorrow());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useLayoutEffect(() => {
    formRef.current?.querySelector<HTMLInputElement>("input[type=radio]:checked")?.focus();
  }, []);

  /** 正在编辑的这条 —— 存盘与「下次提醒」读的是同一份，不会各说各话 */
  const draft: Reminder = {
    id: reminder?.id ?? defaults.id,
    // 绑在哪张卡上：新建时由外面给（defaults.cardId）——
    // 少了它，这条提醒就成了整段提醒，卡上那一行再也匹配不上
    cardId: reminder?.cardId ?? defaults.cardId,
    label: reminder?.label ?? defaults.label,
    mode,
    time,
    slot: reminder?.slot,
    days: mode === "weekly" ? days : undefined,
    everyDays: mode === "interval" ? Number(everyDays) : undefined,
    date: mode === "once" || mode === "interval" ? date : undefined,
    on: true,
  };
  const validInterval = mode !== "interval" || validIntervalDays(everyDays, reminder?.everyDays);
  const nextText = validInterval ? nextOccurrenceText(draft) : null;

  async function commit(change: () => void | Promise<void>) {
    setSaving(true);
    setSaveError(false);
    try {
      await change();
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      class="lg-remedit"
      aria-label="编辑卡片提醒"
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        if (!saving && validInterval) void commit(() => onSave(draft));
      }}
    >
      <RadioOptions
        label="提醒方式"
        className="lg-remedit-modes"
        optionClass="lg-chip"
        options={MODE_OPTIONS}
        selected={mode}
        onSelect={setMode}
      />

      <label class="lg-remrow2">
        <span>几点提醒</span>
        <input
          type="time"
          name="time"
          value={time}
          aria-label="提醒时刻"
          // 清空时刻框 ≠ 不要这条提醒。
          // 时刻不合法时 normalizeReminders 会把整条丢掉 —— 那用户只是清了一下
          // 输入框，刚设的提醒就整条没了（设置页那边已经有这道护栏）。
          onInput={(e) => {
            const v = (e.target as HTMLInputElement).value;
            if (!parseTime(v)) return;
            setTime(v);
          }}
        />
      </label>

      {mode === "weekly" ? (
        <div class="lg-remdays" role="group" aria-label="周几">
          {WEEKDAY_LABELS.map((w, i) => (
            <button
              key={w}
              type="button"
              class="lg-chip"
              data-on={days.includes(i) ? "true" : undefined}
              aria-pressed={days.includes(i)}
              aria-label={`周${w}`}
              onClick={() =>
                setDays((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i].sort()))
              }
            >
              {w}
            </button>
          ))}
        </div>
      ) : null}

      {mode === "interval" ? (
        <>
          <IntervalDaysInput value={everyDays} savedDays={reminder?.everyDays} onInput={setEveryDays} />
          <label class="lg-remrow2">
            <span>从哪天开始</span>
            <input
              type="date"
              name="startDate"
              value={date}
              aria-label="从哪天开始"
              onInput={(e) => setDate((e.target as HTMLInputElement).value)}
            />
          </label>
        </>
      ) : null}

      {mode === "once" ? (
        <label class="lg-remrow2">
          <span>哪一天</span>
          <input
            type="date"
            name="date"
            value={date}
            aria-label="哪一天"
            onInput={(e) => setDate((e.target as HTMLInputElement).value)}
          />
        </label>
      ) : null}

      {nextText ? (
        <p class="lg-next">下次提醒：{nextText}</p>
      ) : validInterval ? (
        <p class="lg-hint">
          这个提醒排不出下一次，不会响 —— 换个时间/日期，或至少选一天。
        </p>
      ) : null}

      <div class="lg-btn-row">
        <button type="submit" class="lg-btn" disabled={saving}>
          保存
        </button>
        {reminder ? (
          <button type="button" class="lg-btn lg-btn-ghost" disabled={saving} onClick={() => void commit(onDelete)}>
            删掉
          </button>
        ) : null}
        <button type="button" class="lg-btn lg-btn-ghost" disabled={saving} onClick={onClose}>
          取消
        </button>
      </div>
      {saveError ? <p class="lg-hint" role="alert">提醒保存失败，请重试。</p> : null}
      {unsavedHint ? <p class="lg-hint">{unsavedHint}</p> : null}
    </form>
  );
}

/**
 * 卡片展开态里那一行：「提醒」+ 当前设置 + 设提醒的入口。
 *
 * 只摆值与那颗键 —— 行的名字由外面（卡里的「提醒」那一栏）给。
 */
export function ReminderRow({
  reminder,
  defaults,
  onSave,
  onDelete,
}: {
  reminder?: Reminder;
  defaults: {
    id: string;
    label: string;
    time: string;
    cardId: string | null;
    mode?: ReminderMode;
    days?: number[];
    everyDays?: number;
    date?: string;
  };
  onSave: (reminder: Reminder) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [permission, setPermission] = useState<NotifyPermission | null>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);

  useLayoutEffect(() => {
    if (!editing && wasEditing.current && document.activeElement === document.body) {
      editButton.current?.focus({ preventScroll: true });
    }
    wasEditing.current = editing;
  }, [editing]);

  // 没允许通知时，提醒照样能存下来，但到点不会响 —— 在卡片上就说清楚，
  // 而不是让用户自己去设置页发现。桌面/手机端通常是 granted，不会多出这一行。
  useEffect(() => {
    let alive = true;
    void status().then((s) => {
      if (alive) setPermission(s.permission);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (editing) {
    return (
      <ReminderEditor
        reminder={reminder}
        defaults={defaults}
        notifyPermission={permission}
        onSave={async (r) => {
          await onSave(r);
          setEditing(false);
        }}
        onDelete={async () => {
          await onDelete();
          setEditing(false);
        }}
        onClose={() => setEditing(false)}
      />
    );
  }
  const rowHint = reminder ? permissionHint(permission, false) : null;
  return (
    <>
      <div class="lg-remrow">
        <span class="lg-remval">
          {reminder ? (reminder.on ? describeReminder(reminder) : "已关闭") : "还没设"}
        </span>
        <button ref={editButton} class="lg-linkbtn lg-rembtn" onClick={() => setEditing(true)}>
          {reminder ? "改" : "设提醒"}
        </button>
      </div>
      {rowHint ? <p class="lg-hint">{rowHint}</p> : null}
    </>
  );
}

/**
 * 只改模式的那一排（设置页里那两条整段提醒用）。
 *
 * 绑在卡上的提醒用完整的编辑器（ReminderEditor）—— 那里还要挑时刻。
 */
export function ReminderModePicker({
  reminder,
  onChange,
}: {
  reminder: Reminder;
  onChange: (mode: ReminderMode, extra: Partial<Reminder>) => void;
}) {
  const days = reminder.days ?? [1, 2, 3, 4, 5];
  const savedDays = reminder.everyDays ?? 2;
  const [intervalInput, setIntervalInput] = useState(String(savedDays));
  useEffect(() => setIntervalInput(String(savedDays)), [savedDays, reminder.mode]);
  const nextText = nextOccurrenceText(reminder);
  return (
    <div class="lg-rempicker">
      <RadioOptions
        label={`${reminder.label}提醒方式`}
        className="lg-remedit-modes"
        optionClass="lg-chip"
        options={MODE_OPTIONS}
        selected={reminder.mode}
        onSelect={(mode) => onChange(mode, {
          days: mode === "weekly" ? days : undefined,
          everyDays: mode === "interval" ? savedDays : undefined,
          date: mode === "once" || mode === "interval" ? (reminder.date ?? tomorrow()) : undefined,
        })}
      />

      {reminder.mode === "weekly" ? (
        <div class="lg-remdays" role="group" aria-label="周几">
          {WEEKDAY_LABELS.map((w, i) => (
            <button
              key={w}
              class="lg-chip"
              data-on={days.includes(i) ? "true" : undefined}
              aria-pressed={days.includes(i)}
              aria-label={`周${w}`}
              onClick={() =>
                onChange("weekly", {
                  days: days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort(),
                })
              }
            >
              {w}
            </button>
          ))}
        </div>
      ) : null}

      {reminder.mode === "interval" ? (
        <IntervalDaysInput
          value={intervalInput}
          savedDays={savedDays}
          onInput={setIntervalInput}
          onCommit={(everyDays) => onChange("interval", { everyDays })}
        />
      ) : null}

      {reminder.mode === "once" ? (
        <label class="lg-remrow2">
          <span>哪一天</span>
          <input
            type="date"
            value={reminder.date ?? tomorrow()}
            aria-label="哪一天"
            onInput={(e) => onChange("once", { date: (e.target as HTMLInputElement).value })}
          />
        </label>
      ) : null}
      {/* 设置页里这几条是即时保存的，没有保存按钮可以拦 —— 结果直接摆出来：
          下一次什么时候响，排不出来就明说；关掉的那条不许还写着「下次」。 */}
      {!reminder.on ? (
        <p class="lg-next">已关闭，不会响。</p>
      ) : nextText ? (
        <p class="lg-next">下次提醒：{nextText}</p>
      ) : (
        <p class="lg-hint">
          这个提醒排不出下一次，不会响 —— 换个时间/日期，或至少选一天。
        </p>
      )}
    </div>
  );
}
