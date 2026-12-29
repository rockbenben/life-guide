import path from "node:path";

import { describe, expect, it } from "vitest";

import { filterByMode, guideSteps, MODES } from "../../app/src/domain/routine.ts";
import { loadAllCards } from "../src/cards/load.ts";
import { defaultRoutineIds } from "../src/default-routine.ts";
import { guideFor, stepGuides } from "../src/step-guides.ts";

const root = path.resolve(import.meta.dirname, "..");
const cards = new Map(loadAllCards(path.join(root, "cards"))
  .flatMap(({ data }) => data.cards).map((card) => [card.id, card]));

describe("按操作顺序显示步骤", () => {
  it("覆盖默认清单，短句对应当前版本的原步骤，数字来自本卡", () => {
    expect(Object.keys(stepGuides)).toEqual(expect.arrayContaining(defaultRoutineIds(root)));
    for (const id of Object.keys(stepGuides)) {
      const card = cards.get(id)!;
      const guide = guideFor(card);
      expect(guide, id).toBeDefined();
      const numbers = JSON.stringify([card.steps, card.remind, card.dose]).match(/\d+(?:\.\d+)?/g) ?? [];
      const lines = guide!.actions.flatMap((step) => step.lines);
      if (guide!.intro) lines.push(...guide!.intro.text.split(/(?<=。)(?=.)/));
      for (const line of lines) {
        expect(line, id).toMatch(/^[^。！？]+[。！？]?」?$/);
        for (const n of line.match(/\d+(?:\.\d+)?/g) ?? []) {
          expect(numbers.map(Number), id + " " + line).toContain(Number(n));
        }
      }
    }
  });

  it("各模式保留原步骤绑定的配图和计时，不重复或漏掉", () => {
    for (const id of Object.keys(stepGuides)) {
      const card = cards.get(id)!;
      for (const mode of MODES) {
        const steps = filterByMode(card.steps, card, mode.id);
        const { actions } = guideSteps(guideFor(card), steps);
        const bindings = (rows: typeof steps) => rows
          .filter((s) => s.included && (s.images || s.duration))
          .map(({ id, images, duration }) => JSON.stringify({ id, images, duration })).sort();
        expect(bindings(actions), id + " " + mode.id).toEqual(bindings(steps));
      }
    }
  });

  it("食谱和日常动作先准备再操作，拆分的计时跟着实际动作", () => {
    function display(id: string) {
      const card = cards.get(id)!;
      return guideSteps(guideFor(card), filterByMode(card.steps, card, "normal")).actions;
    }
    const oil = display("chili-oil-hot-oil").map((s) => s.text);
    expect(oil[1]).toContain("160℃");
    expect(oil[2]).toContain("筷子");
    expect(display("soy-meat-burger")[0].text).toContain("泡水");
    expect(display("disaster-message-record")[0].text).toContain("约好");
    const curry = display("miso-curry-laksa");
    expect(curry.find((s) => s.duration?.sec === 120)?.text).toContain("炒 2 分钟");
    expect(curry.at(-1)?.duration).toBeUndefined();
  });

  it("疾病要点保留警示信号和就医条件", () => {
    const card = cards.get("lung-cancer-urgent-symptoms")!;
    const { actions } = guideSteps(guideFor(card), filterByMode(card.steps, card, "normal"));
    const alert = card.notices?.find((notice) => notice.level === "seek-care");
    expect(alert?.text).toContain("血痰");
    expect(alert?.text).toContain("不要等下一次筛查");
    expect(actions).toHaveLength(1);
    expect(actions[0].text).toContain("初期");
    for (const id of Object.keys(stepGuides)) {
      const source = cards.get(id)!;
      if (guideFor(source)!.actions.length) continue;
      const alerts = source.notices?.filter((n) => n.level !== "info") ?? [];
      expect(source.steps.every((s) => alerts.some((n) => n.text.includes(s.text))), id).toBe(true);
      expect(guideSteps(guideFor(source), filterByMode(source.steps, source, "normal")).actions).toEqual([]);
    }
  });

  it("忙档不把精简掉的准备步骤加回来，替代和跳过也优先于短句", () => {
    const card = cards.get("face-wash")!;
    const guide = guideFor(card);
    const { actions: busy } = guideSteps(guide, filterByMode(card.steps, card, "busy"));
    expect(busy[0].text).toContain("绵密泡沫");
    expect(busy.map((s) => s.text).join("")).not.toContain("洁面乳");
    const variants = { travel: { replace: { text: "替代动作" } }, sick: { skip: true } };
    const travel = filterByMode(card.steps, { variants }, "travel");
    expect(guideSteps(guide, travel).actions).toEqual([travel[0]]);
    expect(guideSteps(guide, filterByMode(card.steps, { variants }, "sick")).actions).toEqual([]);
  });

  it("提示不占用计时动作的序号，也跟随模式筛选", () => {
    const stretch = cards.get("vascular-stretch")!;
    const { actions, intro } = guideSteps(guideFor(stretch), filterByMode(stretch.steps, stretch, "normal"));
    expect(intro).toContain("休息");
    expect(actions).toHaveLength(5);
    expect(actions.every((s) => s.duration?.sec === 30)).toBe(true);
    const clean = cards.get("eyelid-clean")!;
    expect(guideSteps(guideFor(clean), filterByMode(clean.steps, clean, "busy")).intro).toBeUndefined();
  });

  it("来源版本变更后回退到完整步骤", () => {
    const card = cards.get("face-wash")!;
    const guide = guideFor({ ...card, review: { ...card.review!, hash: "new" } });
    expect(guide).toBeUndefined();
    const steps = filterByMode(card.steps, card, "normal");
    expect(guideSteps(guide, steps).actions).toEqual(steps);
  });
});
