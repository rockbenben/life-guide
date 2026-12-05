/**
 * 卡片：一行手帖 + 展开成一张用法用量表。
 *
 * 收起态（三行契约，判据在 domain/lines.ts）：
 *   名 / 做什么 / 剂量 —— 外加 stop 级禁忌与 seek-care 提示（安全信息不许折叠）
 *   「做什么」与「名」重复时那一行不显示（同一句话说两遍看着像出了错），
 *   展开态的「做什么」那一行仍然摆原文 —— 收起态省了，原文不许消失（D2）。
 * 展开态：剂量与禁忌放在步骤前，提醒与频率放在步骤后，步骤逐条配图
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
import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import type { ComponentChildren } from "preact";

import type { Card, Mode, ResolvedStep } from "../domain/routine.ts";
import { canJoinRoutine, filterByMode, skipped } from "../domain/routine.ts";
import { cardLines, doseValueText, segmentName } from "../domain/lines.ts";
import { matchSegments } from "../domain/segments.ts";
import type { Segment } from "../domain/segments.ts";
import { cardSlotLabel, type DaySlot } from "../../../schema/slots.ts";
import { stepTimings } from "../domain/timer.ts";
import { tagText } from "../domain/conditions.ts";
import { NOTICE_LABELS, isConditionCard, plainText, sortNotices, urgentNotices } from "../domain/notices.ts";
import { isCustomCard } from "../domain/custom.ts";
import type { ChangeReminders, Reminder } from "../domain/reminders.ts";
import {
  cardReminderId,
  defaultReminderFor,
  defaultTimeForSlot,
} from "../domain/reminders.ts";
import { CADENCE_LABELS, CADENCES, type Cadence } from "../domain/cadence.ts";
import { ReminderRow } from "./Reminder.tsx";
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
  /** 今天这一屏的日期，印上写它 */
  dayOfMonth?: number;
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

function StepRow({ s, active, completed, selectDisabled, onSelect }: {
  s: ResolvedStep;
  active: boolean;
  completed: boolean;
  selectDisabled: boolean;
  onSelect?: () => void;
}) {
  const text = s.replaced ?? s.text;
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

function SegmentBox({ seg }: { seg: Segment }) {
  return (
    <div class="lg-segbox">
      {/* 说人话：标签本身是机器口径（age:senior），界面上不能直接给人看 */}
      <div class="lg-segbox-who">适用：{seg.when.map(tagText).join("、")}</div>
      {seg.action ? <div class="lg-segbox-do">{seg.action.text}</div> : null}
    </div>
  );
}

function SectionTitle({ children }: { children: ComponentChildren }) {
  return <h3>{children}</h3>;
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
  dayOfMonth,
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
  const stepsRef = useRef<HTMLHeadingElement>(null);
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
  const allSteps = filterByMode(baseSteps, card, mode).filter((step) => step.included);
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

  const lines = cardLines(useBaseAction ? card : { ...card, duration: null }, displayName);
  const cautions = m.cautions;
  // 分档换的是**动作本身**：名用这一档给的动作，而 remind 描述的是被换掉的默认动作，
  // 一起显示等于给用户两句互相矛盾的话（§5.1b）。
  const name = segmentName(m) ?? displayName ?? lines.name;
  const doText = useBaseAction ? lines.doText : "";
  const stopCautions = cautions.filter((c) => c.level === "stop");
  const otherCautions = cautions.filter((c) => c.level !== "stop");
  const doctorCautions = otherCautions.filter((c) => c.level === "with-doctor");
  const doses = useBaseAction ? (card.dose ?? []) : [];
  const notices = card.notices ?? [];
  const urgent = urgentNotices(notices);
  // 疾病知识不是「今天要做的事」：左边那一栏写「知识」，不写时段 ——
  // 「随时」挂在一条知识上读着像「随时可以做这条知识」。
  const fixedSlot = canTrack && card.slot && card.slot !== "anytime";
  const slotText = fixedSlot ? cardSlotLabel(card.slot) : "时间自定";
  // 新提醒的默认模式跟着这张卡的频率：周卡别一上来就每天响。
  const reminderDefaults = defaultReminderFor(cadence ?? "daily");
  // 被截断的半句要在展开态读得到（D2）
  const fullRemind = plainText(card.remind?.text ?? "");
  const fullRemindDiffers = fullRemind.replace(/[。！？]+$/, "") !== doText.replace(/[。！？]+$/, "");
  const truncated = !!doText && fullRemindDiffers;
  // 收起态那一行与「名」重复、被整行删掉时，原文仍然要在展开态读得到（D2）
  const showRemind = useBaseAction && !!fullRemind && fullRemindDiffers;

  return (
    <article class="lg-card" data-card-unit={card.id} data-readonly={readOnly || !canTrack ? "true" : undefined}>
      <div class="lg-row" data-done={done ? "true" : "false"}>
        <div class="lg-when">
          {card.recipe ? "烹饪参考" : conditionCard ? "知识" : fixedSlot ? slotText : null}
          {/* 今天不做的卡不该再摆一个时长：那读起来像「要做 30 分钟」 */}
          {conditionCard ? null : isSkipped ? (
            <span class="lg-dur" data-state="mode">
              今天不做
            </span>
          ) : busySteps?.length ? (
            <span class="lg-dur" data-state="mode">
              忙档 · {busySteps.length} 步
            </span>
          ) : lines.duration.text ? (
            <span class="lg-dur" data-state={lines.duration.state}>
              {lines.duration.text}
            </span>
          ) : null}
        </div>

        <button
          class="lg-name-btn"
          ref={nameRef}
          aria-expanded={expanded}
          onClick={onExpand}
        >
          <span class="lg-name">{name}</span>
          {modeFlag ? (
            <span class="lg-modeflag" data-mode={mode}>
              {modeFlag}
            </span>
          ) : null}
          {!isSkipped && doText ? (
            <span class="lg-do" title={truncated ? fullRemind : undefined}>
              {doText}
            </span>
          ) : null}
          {!isSkipped && useBaseAction && lines.doses.length ? (
            <span class="lg-dose">
              {lines.doses.map((d, i) => (
                <span key={i}>
                  <b class="tabular">{doseValueText(d)}</b>{" "}
                  {d.what}
                </span>
              ))}
            </span>
          ) : null}
          {/* 分档给的剂量是一句话，不是数：用正文字重，别伪装成朱红数字 */}
          {!isSkipped && m.segment && m.dose ? <span class="lg-segdose">{m.dose}</span> : null}
          {/* R11：stop 级禁忌全文必须在收起态。多条并成一行，不再一人一块粉底 */}
          {stopCautions.length && !expanded ? (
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
          {!expanded && doctorCautions.length > 0 ? (
            <span class="lg-doctor-note"><b>遵医嘱</b> {doctorCautions.map((c) => c.text).join(" · ")}</span>
          ) : null}
          {m.segment ? (
            <span class="lg-segflag">按你的情况换了动作</span>
          ) : null}
          {multipleGroups ? <span class="lg-segflag">符合多个分组，做法请对照手册原文</span> : null}
        </button>

        {readOnly || !canTrack ? null : (
          <button
            class="lg-seal"
            data-empty={done ? "false" : "true"}
            aria-pressed={done}
            disabled={sealDisabled}
            aria-disabled={sealDisabled}
            aria-label={
              sealDisabled
                ? "今天不做"
                : done
                  ? `取消今天这一格（${dayOfMonth ?? "印"}）`
                  : "盖上今天这一格"
            }
            title={
              sealDisabled ? "今天不做" : done ? "取消今天这一格" : "盖个印：记下今天做过了"
            }
            onClick={() => {
              onToggle();
              // 盖完印就收起：这一件做完了，展开的那一大张没有理由继续占着屏。
              // 收起时卡还没盖过印（collapsed），onExpand 是「开合」的意思，
              // 所以只有正开着才收 —— 否则点一下会把卡打开。
              if (expanded) onExpand();
            }}
          >
            <i>{done ? dayOfMonth ?? "印" : ""}</i>
          </button>
        )}
      </div>

      {expanded ? (
        <div class="lg-guide">
          <div class="lg-guide-nav">
            {onSkipToday && !done && !isSkipped ? (
              <button type="button" class="lg-jump" onClick={onSkipToday} title="只跳过今天，明天会回来">
                今天不做
              </button>
            ) : null}
            {!isSkipped && allSteps.length ? (
              <button class="lg-jump" onClick={() => stepsRef.current?.focus()}>
                {conditionCard ? "跳到要点" : "跳到步骤"}
              </button>
            ) : null}
            <button class="lg-jump" onClick={() => endRef.current?.querySelector<HTMLButtonElement>(".lg-close")?.focus()}>
              跳到卡末（收起{endExtra ? ` · ${endExtra}` : ""}）
            </button>
          </div>

          {isSkipped ? <p class="lg-do">这个模式今天不做这一件。</p> : null}

          {cautions.length ? (
            <div class="lg-sec lg-safety-section">
              <SectionTitle>禁忌与注意</SectionTitle>
              <ul class="lg-caut">
                {[...stopCautions, ...otherCautions].map((c, i) => (
                  <li key={i} data-level={c.level}>
                    {c.level === "with-doctor" ? <b>遵医嘱 </b> : null}{c.text}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {!isSkipped && (doses.length > 0 || (m.segment && m.dose)) ? (
            <div class="lg-sec lg-dose-section">
              <SectionTitle>剂量</SectionTitle>
              {m.segment ? (
                <p class="lg-dose-item">{m.dose}</p>
              ) : (
                <ul class="lg-dl" role="list">
                  {doses.map((d, i) => (
                    <li class="lg-dose-item" key={i}>
                      <b class="tabular">{doseValueText(d)}</b>
                      <span>{d.what}</span>
                      {d.derived ? (
                        <span class="lg-note-inline">推算：{d.derived.formula}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}

          {!isSkipped && showRemind ? (
            <div class="lg-sec">
              <SectionTitle>做什么</SectionTitle>
              <p class="lg-fullremind">{fullRemind}</p>
            </div>
          ) : null}

          {!isSkipped && m.segment ? (
            <div class="lg-sec">
              <SectionTitle>按你的情况</SectionTitle>
              <SegmentBox seg={m.segment} />
            </div>
          ) : null}

          {notices.length ? (
            <div class="lg-sec">
              <SectionTitle>提示</SectionTitle>
              <ul class="lg-caut">
                {sortNotices(notices).map((n, i) => (
                  <li key={i} data-level={n.level === "seek-care" ? "stop" : "info"}>
                    <b>{NOTICE_LABELS[n.level]}</b> {n.text}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {!isSkipped && !conditionCard && !multipleGroups ? (
            <dl class="lg-kv lg-guide-timing">
              {/* 耗时这一行只在真给得出数的时候才摆；忙档不把原卡时长冒充自己的 */}
              {lines.duration.text || busySteps?.length ? (
                <>
                  <dt>耗时</dt>
                  <dd>
                    {busySteps?.length ? (
                      <span>
                        忙档只做 {busySteps.length} 步
                        {lines.duration.text
                          ? `；原卡 ${lines.duration.text.replace(/^推算 /, "")}`
                          : "；原卡时长未给"}
                      </span>
                    ) : (
                      <>
                        <span class="tabular">
                          {lines.duration.text!.replace(/^推算 /, "")}
                        </span>
                        {lines.duration.state === "derived" ? (
                          <span class="lg-note-inline">
                            推算：{lines.duration.formula ?? "算式未记"}
                          </span>
                        ) : null}
                      </>
                    )}
                  </dd>
                </>
              ) : null}
              {/* 计时器（作者定的位置：展开态「耗时」这一行旁边）。
                  知道时长 → 倒计时；不知道 → 正计时。
                  忙档只做几步、时长未知，所以忙档下摆的是正计时 ——
                  拿原卡的时长去倒计时，倒的是「原卡」的数，不是「忙档」这一次的。 */}
              <dt>计时</dt>
              <dd>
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
              </dd>
            </dl>
          ) : null}

          {!isSkipped && allSteps.length ? (
            <div class="lg-sec lg-step-section">
              <h3 ref={stepsRef} tabIndex={-1}>
                {conditionCard ? "要点" : "怎么做"} <span>共 {allSteps.length} {conditionCard ? "条" : "步"}</span>
              </h3>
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
            <div class="lg-sec">
              <p class="lg-do">这一档换的是另一个动作，具体步骤在那一篇里。</p>
            </div>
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
            {useBaseAction && !isSkipped && card.effect ? (
              <>
                <dt>原文说明</dt>
                <dd>
                  {card.effect.text}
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
              ) : (
                <span>{name}</span>
              )}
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
