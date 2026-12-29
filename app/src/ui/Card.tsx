/**
 * 卡片：一行手帖 + 展开成一张用法用量表。
 *
 * 今天的清单收起时只留动作名、剂量和安全提示。手册和没有动作名的卡还会显示做法摘要：
 *   名 / 做什么 / 剂量 —— 外加 stop 级禁忌与 seek-care 提示（安全信息不许折叠）
 *   「做什么」与「名」重复时那一行不显示（同一句话说两遍看着像出了错），
 *   展开态的「做什么」那一行仍然摆原文 —— 收起态省了，原文不许消失（D2）。
 * 展开态：安全提示留在卡头，先读步骤，完整剂量和补充说明在步骤之后。
 *   （卡里的事实就是原文的话，不再另摆引文；来源链接在页脚，跳到那一篇）
 *
 * 键盘通路（batch2 量出来的两条）：
 *   · Esc 收起，并把焦点还给那颗名字键 —— 之前按 Esc 什么都不发生
 *   · 展开态顶部一个「跳到本卡末尾」的跳转键 —— 23 步的长卡从卡头到「收起」
 *     要 Tab 17 站，其中 15 站是同名按钮
 *
 * 注意类名：daisyUI 的类名是保留字（`steps` 是它的步骤条组件、`card-body`
 * 是它的卡片体），撞上就会被悄悄接管样式。本文件自己的钩子类名一律带 `lg-` 前缀。
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";

import { UiIcon } from "./UiIcon.tsx";
import type { Card, Mode, ResolvedStep } from "../domain/routine.ts";
import { canJoinRoutine, filterByMode, guideSteps, skipped } from "../domain/routine.ts";
import { cardLines, doseSummary, doseValueText, segmentName } from "../domain/lines.ts";
import { matchSegments } from "../domain/segments.ts";
import { cardSlotLabel, type DaySlot } from "../../../schema/slots.ts";
import { stepTimings } from "../domain/timer.ts";
import { tagText } from "../domain/conditions.ts";
import { NOTICE_LABELS, isConditionCard, plainText, urgentNotices } from "../domain/notices.ts";
import { isCustomCard } from "../domain/custom.ts";
import type { ChangeReminders, Reminder } from "../domain/reminders.ts";
import {
  cardReminderId,
  defaultReminderFor,
  defaultTimeForSlot,
} from "../domain/reminders.ts";
import { CADENCE_LABELS, CADENCES, type Cadence } from "../domain/cadence.ts";
import { ReminderRow } from "./Reminder.tsx";
import { ActionIcon } from "./ActionIcon.tsx";
import { Timer } from "./Timer.tsx";
import { StepTimer } from "./StepTimer.tsx";

export interface CardProps {
  card: Card;
  mode: Mode;
  userTags: string[];
  done: boolean;
  /** 累计做了多少天 */
  streakDays: number;
  onToggle: () => void;
  expanded: boolean;
  onExpand: () => void;
  onSkipToday?: () => void;
  /** 只读展示（疾病卡、手册里的卡片）：不给盖章 */
  readOnly?: boolean;
  /** 这张卡的提醒（App 级的设置；绑在卡上的那一条） */
  reminders?: Reminder[];
  onRemindersChange?: ChangeReminders;
  reminderSlot?: DaySlot;
  /**
   * 屏上显示的名字。
   *
   * 默认是原文小节名；**一个小节拆出多张卡时**（刷牙/牙线、三个穴位…）
   * 名字会撞车，父组件会传一个回落过的名字进来（domain/lines.ts 的 displayNames）。
   */
  displayName?: string;
  /** 跳到这张卡对应的原文小节 */
  onOpenArticle?: (path: string, anchor?: string) => void;
  /** 那张卡出自哪一篇的篇名 */
  articleTitle?: string;
  /** 多久做一次（今天页才给改；手册只读） */
  cadence?: Cadence;
  onCadenceChange?: (cadence: Cadence) => void;
  /**
   * 本卡末尾除了「收起」还有哪颗键（如「移出日常」）。
   *
   * 手机上展开一张卡有 1200 多像素高，末尾的键在首屏里根本看不到，
   * 而首启说明写着「展开卡片可改」。跳到末尾的那颗键是唯一能把它带到眼前的
   * 入口，所以把末尾有什么写在这颗键上。
   */
  endExtra?: string;
}
/** 警示符号画成 SVG：⚠ 这个字符在部分安卓上是彩色 emoji，且不吃 CSS 颜色。 */
function Warn() {
  return (
    <svg class="lg-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 1.8 15 14H1z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
      <path d="M8 6.2v3.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
      <circle cx="8" cy="11.7" r="0.85" fill="currentColor" />
    </svg>
  );
}

function stepText(step: ResolvedStep) {
  return (step.replaced ?? step.text).replace(/^做法\s+/, "");
}

function StepRow({ s, active, completed, selectDisabled, onSelect }: {
  s: ResolvedStep;
  active: boolean;
  completed: boolean;
  selectDisabled: boolean;
  onSelect?: () => void;
}) {
  const text = stepText(s);
  return (
    <li aria-current={active ? "step" : undefined}>
      {onSelect ? (
        <button type="button" class="lg-step-select" disabled={selectDisabled} onClick={onSelect}>
          <span>{text}</span>
          <span class="lg-step-select-meta">
            {!selectDisabled ? (
              <span class="lg-step-select-label">{active ? "当前步骤" : "选此步"}</span>
            ) : null}
            {completed ? (
              <span class="lg-step-completed"><span aria-hidden="true">✓</span> 已完成</span>
            ) : null}
          </span>
        </button>
      ) : (
        <p>{text}</p>
      )}
      {s.images?.length ? (
        // 图按原比例显示：快照里横图、竖图、方图都有，固定比例的盒子
        // 会把竖图压成一条。一步只有一张图时给足尺寸，多张才排成两列。
        s.images.length === 1 ? (
          <img src={s.images[0]} alt={s.text} loading="lazy" />
        ) : (
          <div class="lg-imgs">
            {s.images.map((u) => (
              <img key={u} src={u} alt={s.text} loading="lazy" />
            ))}
          </div>
        )
      ) : null}
    </li>
  );
}

// 只忽略排版和句末标点。范围、单位、否定词不同的两句话必须分开保留。
function comparisonText(text: string) {
  return plainText(text).replace(/\s/g, "").replace(/[。！？]+$/, "");
}

export function CardView({
  card,
  mode,
  userTags,
  done,
  streakDays,
  onToggle,
  expanded,
  onExpand,
  onSkipToday,
  readOnly,
  reminders,
  onRemindersChange,
  reminderSlot,
  displayName,
  onOpenArticle,
  articleTitle,
  cadence,
  onCadenceChange,
  endExtra,
}: CardProps) {
  const [allOpen, setAllOpen] = useState(false);
  const [stepSelection, setStepSelection] = useState<{ index: number } | null>(null);
  const [{ completedSteps, makeup }, setStepProgress] = useState({
    completedSteps: new Set<number>() as ReadonlySet<number>,
    makeup: false,
  });
  const onCompletedStepsChange = useCallback((completedSteps: ReadonlySet<number>, makeup: boolean) => {
    setStepProgress({ completedSteps, makeup });
  }, []);
  const [stepPosition, setStepPosition] = useState({ index: null as number | null, scroll: false });
  const activeStep = stepPosition.index;
  const onActiveStepChange = useCallback((index: number | null, scroll = false) => {
    setStepPosition((previous) => {
      if (previous.index === index && !scroll) return previous;
      // 自动开始时保留读者所在位置，卡片可能还有不计时的准备步骤。
      return { index, scroll: scroll || previous.index != null };
    });
  }, []);
  const nameRef = useRef<HTMLButtonElement>(null);
  const stepListRef = useRef<HTMLOListElement | HTMLUListElement>(null);
  const stepTimerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const conditionCard = !card.recipe && isConditionCard(card);
  const canTrack = canJoinRoutine(card);
  const m = matchSegments(card, userTags);
  const multipleGroups = m.matched.length > 1;
  const useBaseAction = m.matched.length === 0;
  // 模式（忙/出差/生病）决定做哪几步；分档（人群）决定换成哪个动作。
  // 两者都要用时，先用分档换掉动作与步骤，再对换后的步骤套模式。
  const baseSteps = useBaseAction ? card.steps : (m.segment?.steps ?? []);
  const resolved = filterByMode(baseSteps, card, mode);
  const guide = useBaseAction ? card.guide : undefined;
  const { actions: allSteps, intro } = guideSteps(guide, resolved);
  const originals = expanded && guide ? resolved.filter((step) => step.included && !step.replaced) : [];
  const timedIndices = new Set(expanded && !conditionCard ? stepTimings(allSteps).map(({ index }) => index) : []);
  const DetailsList = conditionCard ? "ul" : "ol";
  // 长卡分批：实测 23 步那张全展开是 6 屏，读到后面已经忘了前面。
  // 安全信息（stop 禁忌）不受这条影响 —— 它必须在收起态就全在（R11）。
  const longList = allSteps.length > STEP_CHUNK;
  const activePastFold = activeStep != null && activeStep >= STEP_CHUNK;
  const stepsExpanded = allOpen || activePastFold;
  const shownSteps = longList && !stepsExpanded ? allSteps.slice(0, STEP_CHUNK) : allSteps;
  const isSkipped = skipped(card, mode);
  const sealDisabled = isSkipped && !done;
  const modeVariant = mode === "normal" ? undefined : card.variants?.[mode];
  const busySteps = mode === "busy" && modeVariant?.include ? allSteps : undefined;
  const modeFlag =
    isSkipped || mode === "normal" || !modeVariant || (busySteps && !busySteps.length)
      ? null
      : mode === "busy"
        ? "忙档"
        : mode === "travel"
          ? "出差版"
          : "生病版";

  useEffect(() => {
    if (!expanded || activeStep == null) return;
    if (activePastFold) setAllOpen(true);
    if (!stepPosition.scroll) return;
    const step = stepListRef.current?.querySelector('[aria-current="step"]');
    const timer = stepTimerRef.current;
    if (!step || !timer) return;
    // 给吸顶计时器留出实际高度，让当前步骤的文字排在读数下方。
    const timerInset = Number.parseFloat(getComputedStyle(timer).top) || 0;
    const timerBottom = timerInset + timer.getBoundingClientRect().height;
    window.scrollBy({ top: step.getBoundingClientRect().top - timerBottom - 10 });
  }, [expanded, stepPosition, activeStep, activePastFold]);

  // Esc 收起，并把焦点还给触发它的那颗键
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      onExpand();
      nameRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [expanded, onExpand]);

  /**
   * 点别处就收起。
   *
   * **怎么算「这张卡」**：按 data-card-unit 往上找最近的那一层。
   * 为什么不用 cardRef.contains：末尾那排键（如「移出日常」）
   * 画在卡片外面（TodayLog 里是 article 的兄弟节点），只查 article 会把
   * 它们当成「别处」—— 点「移出日常」时那张确认行会先被收掉。
   * 整张卡（含末尾那排键）挂同一个 data-card-unit，找最近的那层就对了。
   *
   * **为什么用 click 而不是 pointerdown**：手指按下就收起，会在**滑动**列表时
   * 也收起来 —— 拇指按在屏幕上想往下翻，卡却先合上了。click 要等抬手，
   * 而抬手前没挪动过才算「点」，滑动不会触发它。
   *
   * **为什么用 capture**：capture 先于被点的那颗键自己的 handler 跑。
   * 点另一张卡的名字时，顺序必须是「先收起旧的、再展开新的」——
   * 反过来的话，旧卡那句「点了别处就收」会在新卡展开之后才执行，
   * 两张卡一起收掉（点谁都没反应）。这个顺序靠 capture 定住。
   */
  useEffect(() => {
    if (!expanded) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target;
      const unit =
        target instanceof Element ? target.closest("[data-card-unit]") : null;
      if (unit?.getAttribute("data-card-unit") === card.id) return;
      onExpand();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [expanded, onExpand, card.id]);

  const daily = !readOnly && canTrack;
  const compact = daily && !expanded;
  const lines = cardLines(useBaseAction ? card : { ...card, duration: null }, displayName, compact);
  const name = segmentName(m) || displayName || lines.name;
  const segmentAction = m.segment?.action?.text;
  const doText = useBaseAction && !expanded ? lines.doText : "";
  const stopCautions = m.cautions.filter((c) => c.level === "stop");
  const doctorCautions = m.cautions.filter((c) => c.level === "with-doctor");
  const doses = useBaseAction ? (card.dose ?? []) : [];
  const summary = !expanded && !isSkipped && useBaseAction ? doseSummary(lines.doses) : [];
  // 这张卡的补涂间隔只在提醒里，短标题不再包含它。
  if (compact && useBaseAction && !isSkipped && !summary.length && card.id === "sunscreen-reapply") {
    summary.push({ label: card.remind.text });
  }
  const notices = card.notices ?? [];
  const urgent = urgentNotices(notices);
  // 疾病知识不是「今天要做的事」：左边那一栏写「知识」，不写时段 ——
  // 「随时」挂在一条知识上读着像「随时可以做这条知识」。
  const fixedSlot = canTrack && card.slot && card.slot !== "anytime";
  const slotText = fixedSlot ? cardSlotLabel(card.slot) : "时间自定";
  // 新提醒的默认模式跟着这张卡的频率：周卡别一上来就每天响。
  const reminderDefaults = defaultReminderFor(cadence ?? "daily");
  const fullRemind = plainText(card.remind?.text ?? "");
  const truncated = !!doText && comparisonText(fullRemind) !== comparisonText(doText);
  const hasSteps = !isSkipped && allSteps.length > 0;
  const hasDoses = !isSkipped && doses.length > 0;
  const showTimer = !isSkipped && !conditionCard && !multipleGroups;
  const derivedTime = showTimer && !busySteps?.length && lines.duration.state === "derived";

  // 不删步骤（同一个动作可能要重复做），只去掉卡名、步骤和安全提示已经说过的附注。
  const seen = new Set(expanded ? [
    name, ...allSteps.map(stepText), ...originals.map(stepText),
    ...stopCautions.map((c) => c.text), ...doctorCautions.map((c) => c.text),
    ...notices.filter((n) => n.level !== "info").map((n) => n.text),
  ].map(comparisonText) : []);
  function additional(text?: string) {
    if (!expanded || !text) return false;
    const key = comparisonText(text);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }
  const notes = expanded
    ? [...m.cautions, ...notices].filter((c) => c.level === "info" && additional(c.text))
    : [];
  const showRemind = useBaseAction && !isSkipped && guide?.actions.length !== 0 && additional(fullRemind);
  const showEffect = useBaseAction && !isSkipped && additional(card.effect?.text);
  const hasNotes = originals.length > 0 || notes.length > 0 || (hasSteps && showRemind) || showEffect || derivedTime;

  // 点开靠近屏幕下缘的卡时，让标题、禁忌和开头几步一起进入视野。
  useLayoutEffect(() => {
    if (!expanded || !daily) return;
    const heading = nameRef.current;
    if (!heading) return;
    const top = heading.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight / 3) {
      heading.scrollIntoView({ block: "start" });
    }
  }, [expanded, daily]);

  return (
    <article class="lg-card" data-card-unit={card.id} data-readonly={daily ? undefined : "true"}>
      <div class="lg-row" data-compact={daily || undefined} data-done={done ? "true" : "false"}>
        <button
          class="lg-name-btn"
          ref={nameRef}
          aria-expanded={expanded}
          onClick={onExpand}
        >
          <span class="lg-action-head">
            {daily ? <ActionIcon id={card.id} /> : null}
            <span class="lg-action-title">
              <span class="lg-name">{name}</span>
              {(!daily && !expanded) || conditionCard || card.recipe || isSkipped ? (
                <span class="lg-when">
                  {card.recipe ? "烹饪参考" : conditionCard ? "知识" : !expanded && fixedSlot ? slotText : null}
                  {/* 今天不做的卡不该再摆一个时长：那读起来像「要做 30 分钟」 */}
                  {conditionCard ? null : isSkipped ? (
                    <span class="lg-dur" data-state="mode">
                      今天不做
                    </span>
                  ) : expanded ? null : busySteps?.length ? (
                    <span class="lg-dur" data-state="mode">
                      忙档 · {busySteps.length} 步
                    </span>
                  ) : lines.duration.text ? (
                    <span class="lg-dur" data-state={lines.duration.state}>
                      {lines.duration.text}
                    </span>
                  ) : null}
                </span>
              ) : null}
            </span>
          </span>
          {modeFlag && (expanded || (!daily && !busySteps?.length)) ? (
            <span class="lg-modeflag" data-mode={mode}>
              {modeFlag}
            </span>
          ) : null}
          {!isSkipped && doText ? (
            <span class="lg-do" title={truncated ? fullRemind : undefined}>
              {doText}
            </span>
          ) : null}
          {summary.length ? (
            <span class="lg-dose">
              {summary.map(({ label, amount, suffix }, i) => (
                <span key={i}>
                  {label}
                  {amount ? <b class="tabular">{label ? " " : ""}{amount}</b> : null}
                  {suffix ? " " + suffix : null}
                  {i < summary.length - 1 ? "，" : null}
                </span>
              ))}
            </span>
          ) : null}
          {/* 分档给的剂量是一句话，不是数：用正文字重，别伪装成朱红数字 */}
          {!isSkipped && m.segment && m.dose ? <span class="lg-segdose">{m.dose}</span> : null}
          {/* R11：stop 级禁忌全文必须在收起态。多条并成一行，不再一人一块粉底 */}
          {stopCautions.length ? (
            <span class="lg-stop">
              <Warn />
              <span>{stopCautions.map((c) => c.text).join(" · ")}</span>
            </span>
          ) : null}
          {urgent.map((n, i) => (
            <span key={i} class="lg-stop" data-notice="true">
              <Warn />
              <span>
                {NOTICE_LABELS[n.level]}：{n.text}
              </span>
            </span>
          ))}
          {doctorCautions.length > 0 ? (
            <span class="lg-doctor-note"><b>遵医嘱</b> {doctorCautions.map((c) => c.text).join(" · ")}</span>
          ) : null}
          {expanded && notices.filter((n) => n.level === "with-doctor").map((n, i) => (
            <span key={i} class="lg-doctor-note"><b>遵医嘱</b> {n.text}</span>
          ))}
          {!compact && m.segment ? (
            <span class="lg-segflag">适用：{m.segment.when.map(tagText).join("、")}</span>
          ) : null}
          {multipleGroups ? <span class="lg-segflag">符合多个分组，做法请对照手册原文</span> : null}
        </button>

        {!daily ? null : (
          <button
            class="lg-seal"
            aria-pressed={done}
            disabled={sealDisabled}
            aria-disabled={sealDisabled}
            aria-label={sealDisabled ? `今天不做：${name}` : done
              ? `取消完成：${name}`
              : `标记完成：${name}`}
            title={sealDisabled ? "今天不做" : done ? "取消完成" : "标记完成"}
            onClick={() => {
              onToggle();
              // 盖完印就收起：这一件做完了，展开的那一大张没有理由继续占着屏。
              // 收起时卡还没盖过印（collapsed），onExpand 是「开合」的意思，
              // 所以只有正开着才收 —— 否则点一下会把卡打开。
              if (expanded) onExpand();
            }}
          >
            <i aria-hidden="true">
              {done ? <UiIcon name="check" /> : sealDisabled ? <UiIcon name="pause" /> : null}
            </i>
          </button>
        )}
      </div>

      {expanded ? (
        <div class="lg-guide">
          {!hasSteps && showRemind ? <p class="lg-fullremind">{fullRemind}</p> : null}
          <div class="lg-guide-nav">
            {hasSteps ? (
              <h3>
                {conditionCard ? "要点" : "怎么做"} <span>共 {allSteps.length} {conditionCard ? "条" : "步"}</span>
              </h3>
            ) : null}
            {showTimer ? (
              <div class="lg-guide-timing">
                {timedIndices.size || derivedTime ? (
                  <span>{timedIndices.size ? "整组" : ""}{derivedTime ? "推算" : ""}</span>
                ) : null}
                <Timer
                  key={`${card.id}:${mode}:${m.segment?.id ?? ""}`}
                  duration={
                    busySteps?.length
                      ? null
                      : {
                          sec: lines.duration.sec,
                          derived: lines.duration.state === "derived",
                        }
                  }
                  title={name}
                  cardId={card.id}
                />
              </div>
            ) : null}
            <div class="lg-guide-actions">
              {onSkipToday && !done && !isSkipped ? (
                <button type="button" class="lg-jump" onClick={onSkipToday} title="只跳过今天，明天会回来">
                  今天不做
                </button>
              ) : null}
              {hasSteps ? (
                <button
                  class="lg-jump"
                  aria-label={`到卡末（收起${endExtra ? ` · ${endExtra}` : ""}）`}
                  onClick={() => endRef.current?.querySelector<HTMLButtonElement>(".lg-close")?.focus()}
                >
                  到卡末
                </button>
              ) : null}
            </div>
          </div>

          {hasSteps ? (
            <div class="lg-step-section">
              {/* 分步计时（2026-10-30 加）：这张卡的步骤各自带时长时，
                  按步走 —— 这一步归零就跳下一步，自动接着数。
                  卡级那个「耗时」读数是**整张卡的总时长**，两者不是一回事：
                  血管拉伸那张卡的总时长是 7 分钟（两足各 2 回 + 组间休息），
                  而每个动作本身只保持 30 秒。 */}
              {timedIndices.size ? <div class="lg-step-timer-dock" ref={stepTimerRef}>
                <StepTimer
                  key={`${card.id}:${mode}:${m.segment?.id ?? ""}`}
                  steps={allSteps}
                  title={name}
                  cardId={card.id}
                  onActiveStepChange={onActiveStepChange}
                  onCompletedStepsChange={onCompletedStepsChange}
                  selection={stepSelection}
                />
              </div> : null}
              {intro ? <p class="lg-fullremind">{intro}</p> : null}
              <DetailsList
                class={conditionCard ? "lg-steps lg-points" : "lg-steps"}
                role="list"
                ref={(element: HTMLOListElement | HTMLUListElement | null) => {
                  stepListRef.current = element;
                }}
              >
                {shownSteps.map((s, i) => (
                  <StepRow
                    key={s.id ?? i}
                    s={s}
                    active={i === activeStep}
                    completed={completedSteps.has(i)}
                    selectDisabled={makeup && completedSteps.has(i)}
                    onSelect={timedIndices.has(i) ? () => setStepSelection({ index: i }) : undefined}
                  />
                ))}
              </DetailsList>
              {longList && !activePastFold ? (
                <button
                  class="lg-more"
                  aria-expanded={stepsExpanded}
                  onClick={() => setAllOpen(!allOpen)}
                >
                  {allOpen
                    ? `只看前 ${STEP_CHUNK} ${conditionCard ? "条" : "步"}`
                    : `还有 ${allSteps.length - STEP_CHUNK} ${conditionCard ? "条" : "步"}，全展开`}
                </button>
              ) : null}
            </div>
          ) : !isSkipped && m.segment ? (
            // 分档换的是另一个动作，默认步骤属于原来那个动作，不能拿来当这一步的指导
            <p class="lg-do">{segmentAction && segmentAction !== name ? segmentAction : "这项动作的步骤请查看手册。"}</p>
          ) : null}

          {hasDoses || hasNotes ? (
            <details class="lg-guide-notes">
              <summary class="lg-fold-sum">{hasDoses ? (hasNotes ? "用量与说明" : "完整用量") : "补充说明"}</summary>
              {hasDoses ? (
                <ul class="lg-dl lg-dose-section" aria-label="完整用量">
                  {doses.map((d, i) => (
                    <li class="lg-dose-item" key={i}>
                      <b class="tabular">{doseValueText(d)}</b>
                      <span>{d.what}</span>
                      {d.derived ? <span class="lg-note-inline">推算：{d.derived.formula}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
              {derivedTime ? <p>耗时推算：{lines.duration.formula ?? "算式未记"}</p> : null}
              {hasSteps && showRemind ? <p>{fullRemind}</p> : null}
              {notes.length ? (
                <ul class="lg-caut">
                  {notes.map((c, i) => <li key={i}>{c.text}</li>)}
                </ul>
              ) : null}
              {showEffect ? <p>{card.effect?.text}</p> : null}
              {originals.length ? (
                <details class="lg-source-steps">
                  <summary class="lg-fold-sum">查看步骤原文</summary>
                  <ul class="lg-caut">
                    {originals.map((s, i) => <li key={s.id ?? i}>{s.text}</li>)}
                  </ul>
                </details>
              ) : null}
            </details>
          ) : null}

          <dl class="lg-kv lg-guide-details">
            {canTrack ? (
              <>
                <dt>时段</dt>
                <dd>{slotText}</dd>
              </>
            ) : null}
            {!readOnly && canTrack && cadence && onCadenceChange ? (
              <>
                <dt>频率</dt>
                <dd>
                  <div class="lg-cats" role="group" aria-label="多久做一次">
                    {CADENCES.map((value) => (
                      <button
                        key={value}
                        class="lg-cat"
                        aria-pressed={value === cadence}
                        onClick={() => onCadenceChange(value)}
                      >
                        {CADENCE_LABELS[value]}
                      </button>
                    ))}
                  </div>
                </dd>
              </>
            ) : null}
            {/* 这张卡自己的提醒：什么时候提醒我做这一件 */}
            {canTrack && reminders && onRemindersChange ? (
              <>
                <dt>提醒</dt>
                <dd>
                  {isSkipped ? <p class="lg-do">当前模式下，这张卡的提醒暂停。</p> : null}
                  <ReminderRow
                    reminder={reminders.find((r) => r.cardId === card.id)}
                    defaults={{
                      id: cardReminderId(card.id),
                      label: name,
                      time: defaultTimeForSlot(card.slot, reminderSlot),
                      cardId: card.id,
                      ...reminderDefaults,
                    }}
                    onSave={(r) =>
                      onRemindersChange((current) => [
                        ...current.filter((x) => x.cardId !== card.id),
                        r,
                      ])
                    }
                    onDelete={() =>
                      onRemindersChange((current) => current.filter((x) => x.cardId !== card.id))
                    }
                  />
                </dd>
              </>
            ) : null}
          </dl>

          {streakDays > 0 ? (
            <p class="lg-streak">
              已做 <span class="tabular">{streakDays}</span> 天
            </p>
          ) : null}

          <div class="lg-foot" ref={endRef}>
            {/* 来源只留这一处：跳到手册里的那一篇 —— 卡里的事实已经是原文的话了 */}
            <span class="lg-from">
              {card.articlePath && onOpenArticle ? (
                <>
                  出自{" "}
                  <button
                    class="lg-linkbtn"
                    onClick={() => onOpenArticle(card.articlePath!, card.source.anchor)}
                  >
                    〈{articleTitle || card.articleTitle || "那一篇"}〉
                  </button>
                </>
              ) : isCustomCard(card) ? (
                /* 用户自己加的：没有出处可说，明说它从哪来 */
                <span>你自己加的</span>
              ) : null}
            </span>
            <button class="lg-close" onClick={onExpand}>
              收起
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

const STEP_CHUNK = 6;
