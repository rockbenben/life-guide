/**
 * R11：stop 级禁忌必须在收起态可见。
 *
 * 这条规则是安全规则，不是样式偏好：禁忌被折叠起来等于没有 ——
 * 用户只会看收起态（列表一眼扫过），展开与否是可选动作。
 *
 * 用组件渲染来测，而不是 e2e：这条规则关心的是「收起态的输出里有没有它」，
 * 组件级渲染就足够断言，也不需要浏览器。设备端的验收另算（见 AGENTS.md §7）。
 */
import { describe, expect, it } from "vitest";
// 用具名导出：包的 .d.ts 是 CJS 风格，default 导入在类型上会被当成模块对象。
// 运行时走的是 ESM 构建，具名导出两边都对得上。
import { render } from "preact-render-to-string";

import { CardView } from "../../src/ui/Card.tsx";
import type { Card } from "../../src/domain/routine.ts";
import type { Reminder } from "../../src/domain/reminders.ts";

const STOP = "眼睛有伤时不要做睑缘清洗";
const INFO = "水温别太烫";

function makeCard(over: Partial<Card> = {}): Card {
  return {
    id: "tears",
    status: "reviewed",
    source: { anchor: "睑缘的清洁" },
    remind: { text: "每天清洗睑缘", quote: "每天清洗睑缘" },
    steps: [{ id: "warm", text: "用温水浸湿棉片", quote: "用温水浸湿棉片" }],
    cautions: [
      { level: "stop", text: STOP, quote: STOP },
      { level: "info", text: INFO, quote: INFO },
    ],
    ...over,
  };
}

function view(
  card: Card,
  expanded: boolean,
  userTags: string[] = [],
  onOpenArticle?: (path: string) => void,
): string {
  return render(
    <CardView
      card={card}
      mode="normal"
      userTags={userTags}
      done={false}
      streakDays={0}
      onToggle={() => {}}
      expanded={expanded}
      onExpand={() => {}}
      onOpenArticle={onOpenArticle}
    />,
  );
}

function viewMode(
  card: Card,
  mode: "busy" | "sick",
  expanded: boolean,
): string {
  return render(
    <CardView
      card={card}
      mode={mode}
      userTags={[]}
      done={false}
      streakDays={0}
      onToggle={() => {}}
      expanded={expanded}
      onExpand={() => {}}
    />,
  );
}

describe("今天的精简卡片", () => {
  it("收起时只用动作名去重剂量，展开后能读到完整做法和时段", () => {
    const text = "用温水轻洗睫毛根部，每次 10 秒";
    const card = makeCard({
      name: "轻洗睫毛根部",
      slot: "morning",
      duration: { basis: "quote", sec: 10 },
      remind: { text },
      dose: [{ value: 10, unit: "秒", what: "每次清洗时长" }],
    });
    const summary = view(card, false);
    expect(summary).toContain("轻洗睫毛根部");
    expect(summary).toContain("10 秒");
    expect(summary).not.toContain("每次清洗时长");
    expect(summary).toContain(STOP);
    expect(summary).not.toContain("早晨");
    expect(summary).not.toContain("用温水");
    expect(summary).not.toContain(INFO);

    const open = view(card, true);
    expect(open).toContain(text);
    expect(open).toContain("早晨");
    expect(open).toContain(INFO);
    expect(open.match(/每次清洗时长/g)).toHaveLength(1);
  });

  it("先读早晚频率，不在「早晚各一次」前重复次数", () => {
    const card = makeCard({
      name: "轻洗睫毛根部",
      dose: [
        { value: 10, unit: "秒", what: "每次清洗时长" },
        { value: 1, unit: "次", what: "早晚各一次" },
        { value: 2, unit: "周", what: "连续做" },
      ],
    });
    const text = view(card, false).replace(/<[^>]*>/g, "");
    expect(text).toContain("早晚各一次，每次 10 秒，连做 2 周");
    expect(text).not.toContain("1 次");
  });

  it("洗脸先读打泡时间和冲洗水温，步骤数留在完整剂量表里", () => {
    const card = makeCard({
      name: "用绵密泡沫洗脸",
      dose: [
        { value: 5, unit: "步", what: "洗脸步骤" },
        { value: 32, valueMax: 34, unit: "℃", what: "温凉水冲洗脸部" },
        { value: 2, unit: "分钟", what: "搓出绵密的泡" },
      ],
    });
    const text = view(card, false).replace(/<[^>]*>/g, "");
    expect(text).toContain("打泡 2 分钟，用 32～34 ℃ 的水冲洗");
    expect(text).not.toContain("5 步");
    expect(view(card, true)).toContain("洗脸步骤");
    expect(view(card, true)).toContain("5 步");
  });

  it("标题中的用量只省去相同项，较小的数、近似值和推算仍能辨认", () => {
    const card = makeCard({
      name: "练习 15 分钟",
      dose: [
        { value: 15, unit: "分钟", what: "总时长" },
        { value: 5, unit: "分钟", what: "热身" },
        { value: 15, unit: "分钟", what: "放松", approximate: true },
        { value: 2, unit: "次", what: "轮数", derived: { formula: "1 + 1" } },
      ],
    });
    const summary = view(card, false);
    expect(summary).not.toContain("总时长");
    expect(summary).toContain("热身");
    expect(summary).toContain("约 15 分钟");
    expect(summary).toContain("推算 2 次");
    const open = view(card, true);
    expect(open).toContain("总时长");
    expect(open).toContain("1 + 1");
  });
});

describe("模式版本", () => {
  it("忙档只显示选中的步骤，并标出忙档", () => {
    const card = makeCard({
      steps: [
        { id: "warm", text: "用温水浸湿棉片", quote: "用温水浸湿棉片" },
        { id: "wipe", text: "用棉片轻擦眼睑", quote: "用棉片轻擦眼睑" },
      ],
      variants: { busy: { include: ["warm"] } },
    });
    const html = viewMode(card, "busy", true);
    expect(html).toContain("忙档");
    expect(html).toContain("共 1 步");
    expect(html.match(/忙档/g)).toHaveLength(1);
    expect(html).toContain("用温水浸湿棉片");
    expect(html).not.toContain("用棉片轻擦眼睑");
  });

  it("忙档步骤先筛选再折叠，唯一适用的步骤不会被藏起来", () => {
    const steps = Array.from({ length: 8 }, (_, i) => ({ id: String(i), text: `动作 ${i + 1}` }));
    const card = makeCard({ steps, variants: { busy: { include: ["7"] } } });
    const html = viewMode(card, "busy", true);
    expect(html).toContain("动作 8");
    expect(html).toContain("共 1 步");
    expect(html).not.toContain("全展开");
  });

  it("生病跳过的卡标今天不做，且不能盖章", () => {
    const card = makeCard({ variants: { sick: { skip: true } } });
    const html = viewMode(card, "sick", false);
    expect(html).toContain("今天不做");
    expect(html).toMatch(/<button[^>]*class="lg-seal"[^>]*disabled/);
  });

  it("生病跳过的卡不再摆原卡时长", () => {
    const card = makeCard({
      duration: { basis: "quote", sec: 1800, quote: "每天 30 分钟" },
      dose: [{ value: 3, unit: "次", what: "原动作次数" }],
      variants: { sick: { skip: true } },
    });
    const html = viewMode(card, "sick", false);
    expect(html).toMatch(/class="lg-dur" data-state="mode">今天不做</);
    expect(html.match(/class="lg-dur"/g)).toHaveLength(1);
    expect(html).not.toContain('class="lg-modeflag"');
    const open = viewMode(card, "sick", true);
    expect(open).toContain(STOP);
    for (const text of ["原动作次数", "用温水浸湿棉片", "每天清洗睑缘", "开始倒计时", "开始正计时"]) {
      expect(open).not.toContain(text);
    }
  });
});

describe("频率", () => {
  it("展开态可以改成每周/每月，当前值有按下标记", () => {
    const html = render(
      <CardView
        card={makeCard()}
        mode="normal"
        userTags={[]}
        done={false}
        streakDays={0}
        onToggle={() => {}}
        expanded
        onExpand={() => {}}
        cadence="weekly"
        onCadenceChange={() => {}}
      />,
    );
    expect(html).toContain("频率");
    expect(html).toMatch(/aria-pressed="true"[^>]*>每週|aria-pressed="true"[^>]*>每周/);
    expect(html).toContain("每月");
  });
});

describe("展开态标题层级", () => {
  it("小节标题是 h3，不从 h2 直接跳到 h4", () => {
    const html = view(makeCard(), true);
    expect(html).toMatch(/<h3[^>]*>怎么做/);
    expect(html).not.toMatch(/<h4[^>]*>怎么做/);
  });
});

describe("疾病知识卡的时间栏", () => {
  it("左边写「知识」，不写「随时」——知识不是今天要做的事", () => {
    const html = view(makeCard({ articleKind: "condition" }), false);
    expect(html).toContain("知识");
    expect(html).not.toContain("随时");
  });

  it("展开态没有「时段」那一行", () => {
    const html = view(makeCard({ articleKind: "condition" }), true);
    expect(html).not.toContain("时段");
  });

  it("疾病知识以要点呈现，不提供计时或盖章", () => {
    const html = view(makeCard({
      articleKind: "condition",
      steps: [{ text: "症状持续时咨询医生", duration: { basis: "quote", sec: 120 } }],
    }), true);
    expect(html).toMatch(/<ul class="lg-steps lg-points"/);
    expect(html).toContain("<h3>要点");
    expect(html).not.toContain("跳到要点");
    expect(html).toContain("症状持续时咨询医生");
    expect(html).not.toContain("开始计时");
    expect(html).not.toContain("lg-step-timer-dock");
    expect(html).not.toContain("lg-seal");
  });
});

describe("完成按钮", () => {
  it("待办用空框表示，读屏名称包含具体动作", () => {
    const html = view(makeCard({ name: "洗脸" }), false);
    expect(html).toContain('aria-label="标记完成：洗脸"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).not.toContain("盖印");
  });

  it("完成后方框里只有对勾，读屏可按动作名撤销", () => {
    const html = render(
      <CardView
        card={makeCard()}
        mode="normal"
        userTags={[]}
        done
        streakDays={0}
        onToggle={() => {}}
        expanded={false}
        onExpand={() => {}}
      />,
    );
    expect(html).toContain('aria-label="取消完成：睑缘的清洁"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toMatch(/class="lg-seal"[^>]*><i aria-hidden="true"><svg/);
  });
});

describe("R11：stop 级禁忌在收起态可见", () => {
  it("收起态就显示 stop 级禁忌", () => {
    expect(view(makeCard(), false)).toContain(STOP);
  });

  it("收起态不塞普通禁忌（那是展开态的内容）", () => {
    expect(view(makeCard(), false)).not.toContain(INFO);
  });

  it("展开态显示全部禁忌", () => {
    const html = view(makeCard(), true);
    expect(html).toContain(STOP);
    expect(html).toContain(INFO);
  });

  it("遵医嘱的条件在收起时可读，展开时在剂量和步骤之前", () => {
    const text = "请先与主治医生确认";
    const card = makeCard({
      cautions: [{ level: "with-doctor", text }],
      dose: [{ value: 3, unit: "次", what: "动作次数" }],
    });
    expect(view(card, false)).toContain(text);
    const open = view(card, true);
    expect(open).toContain("遵医嘱");
    expect(open.indexOf(text)).toBeGreaterThan(-1);
    expect(open.indexOf(text)).toBeLessThan(open.indexOf("lg-dose-section"));
    expect(open.indexOf(text)).toBeLessThan(open.indexOf("lg-step-section"));
  });

  it("命中人群分档时，卡片自己的 stop 禁忌不能丢", () => {
    // 分档换的是动作，安全信息不跟着换 —— 换了动作之后那条禁忌依然成立。
    const card = makeCard({
      segments: [
        {
          id: "bone-senior",
          when: ["age:senior"],
          action: { text: "坐位抬脚跟", quote: "坐位抬脚跟" },
          steps: [{ id: "seated", text: "坐着抬脚跟 20 次", quote: "坐着抬脚跟 20 次" }],
        },
      ],
    });
    const html = view(card, false, ["age:senior"]);
    expect(html).toContain(STOP);
    expect(html).toContain("坐位抬脚跟");
  });

  it("分档的适用人群说人话，不给机器口径", () => {
    // 标签是 age:senior 这种机器口径，界面上要显示「70 岁以上」。
    const card = makeCard({
      segments: [
        {
          id: "bone-senior",
          when: ["age:senior"],
          action: { text: "坐位抬脚跟", quote: "坐位抬脚跟" },
        },
      ],
    });
    const html = view(card, true, ["age:senior"]);
    expect(html).toContain("70 岁以上");
    expect(html).not.toContain("age:senior");
  });

  it("补涂间隔移出标题后仍显示在用量行", () => {
    const text = "如果仍需要防晒，涂后约 2～3 小时补涂。";
    const card = makeCard({ id: "sunscreen-reapply", name: "补涂防晒霜", remind: { text }, cautions: [] });
    expect(view(card, false)).toContain(text);
  });

  it("分组短标题在展开后保持不变，完整动作仍可读", () => {
    const text = "防跌倒——单脚站立、提踵、深蹲";
    const card = makeCard({
      segments: [{ id: "bone-senior", when: ["age:senior"], action: { text } }],
    });
    const folded = view(card, false, ["age:senior"]);
    const open = view(card, true, ["age:senior"]);
    expect(folded).toContain("做防跌倒训练");
    expect(folded).not.toContain(text);
    expect(open).toContain("做防跌倒训练");
    expect(open).toContain(text);
  });

  it("分档换动作时，收起态显示换后的那个动作，不显示被换掉的 remind", () => {
    const card = makeCard({
      remind: { text: "踮起脚尖再快速落下，每天 50 次", quote: "踮起脚尖再快速落下，每天 50 次" },
      dose: [{ value: 50, unit: "次", what: "踮脚次数", quote: "每天 50 次" }],
      duration: { basis: "quote", sec: 90, quote: "90 秒" },
      effect: { text: "默认动作的效果" },
      segments: [
        {
          id: "bone-senior",
          when: ["age:senior"],
          action: { text: "坐位抬脚跟", quote: "坐位抬脚跟" },
          dose: { text: "每侧 10 次", quote: "每侧 10 次" },
        },
      ],
    });
    const html = view(card, false, ["age:senior"]);
    expect(html).toContain("坐位抬脚跟");
    expect(html).not.toContain("踮起脚尖");
    // 默认动作的剂量不许挂到换后的动作上
    expect(html).toContain("每侧 10 次");
    expect(html).not.toContain("50 次");
    const expandedHtml = view(card, true, ["age:senior"]);
    expect(expandedHtml).toContain("每侧 10 次");
    expect(expandedHtml).not.toContain("踮脚次数");
    expect(expandedHtml).not.toContain("每天 50 次");
    expect(expandedHtml).not.toContain("默认动作的效果");
    expect(expandedHtml).not.toContain("开始倒计时");
    expect(expandedHtml).toContain("开始正计时");
    expect(view(card, true)).toContain("开始倒计时");
  });

  it("同时符合两档时保留两档禁忌，动作、剂量和计时等读原文确认", () => {
    const card = makeCard({
      name: "默认动作 50 次",
      duration: { basis: "quote", sec: 90 },
      segments: [
        { id: "one", when: ["age:adult"], action: { text: "分组一的做法" }, avoid: [{ text: "分组一的禁忌" }] },
        { id: "two", when: ["pregnant"], action: { text: "分组二的做法" }, avoid: [{ text: "分组二的禁忌" }] },
      ],
    });
    for (const expanded of [true, false]) {
      const html = view(card, expanded, ["age:adult", "pregnant"]);
      expect(html).toContain("符合多个分组");
      expect(html).toContain("分组一的禁忌");
      expect(html).toContain("分组二的禁忌");
      expect(html).not.toMatch(/默认动作 50 次|分组[一二]的做法|用温水浸湿棉片|开始倒计时|开始正计时/);
    }
  });

  it("长卡默认只展开前 6 步，并说清还剩几步", () => {
    const steps = Array.from({ length: 23 }, (_, i) => ({
      id: `s${i}`,
      text: `第 ${i + 1} 步`,
      quote: `第 ${i + 1} 步`,
    }));
    const html = view(makeCard({ steps }), true);
    expect(html).toContain("第 1 步");
    expect(html).toContain("第 6 步");
    expect(html).not.toContain("第 7 步");
    expect(html).toContain("还有 17 步");
  });

  it("卡里不再出现「原文」，来源只有页脚一个链接", () => {
    const html = view(
      makeCard({
        articlePath: "the-savvy-life-manual/body-care/tooth.md",
        steps: [
          {
            id: "warm",
            text: "甲做法",
            quote: "乙原文里的那句原话",
          },
        ],
      }),
      true,
      [],
      () => {},
    );
    expect(html).toContain("甲做法");
    // 卡里没有「原文」的链接了
    expect(html).not.toContain("lg-srclink");
    expect(html).not.toContain("的原文</button>");
    expect(html).not.toContain("乙原文里的那句原话");
    // 来源在页脚，只有一处
    expect(html).toContain("出自");
    expect(html).toContain("lg-linkbtn");
  });

  it("没有出处可跳时，那条链接也不摆（不能给点不动的键）", () => {
    const html = view(
      makeCard({
        steps: [{ id: "wrap", text: "取一段牙线，两端缠在左右手中指上", quote: "取一段牙线，两端缠在左右手中指上" }],
      }),
      true,
    );
    expect(html).not.toMatch(/第 1 步\s*的原文/);
    expect(html).not.toContain("lg-srclink");
  });

  it("禁忌与提示上也不再有「…的原文」的键", () => {
    const html = view(
      makeCard({
        cautions: [{ level: "info", text: INFO, quote: INFO }],
        notices: [{ level: "seek-care", text: "出现这个症状请就医", quote: "出现这个症状请就医" }],
      }),
      true,
    );
    expect(html).not.toMatch(/注意 1\s*的原文/);
    expect(html).not.toMatch(/提示 1\s*的原文/);
    expect(html).not.toContain("lg-srcbtn");
  });

  it("剂量的范围是一行（32～34 ℃），不拆成上下限两条", () => {
    const html = view(
      makeCard({
        dose: [
          {
            value: 32,
            valueMax: 34,
            unit: "℃",
            what: "温凉水冲洗脸部",
            quote: "用 32 到 34℃ 的温凉水冲洗脸部",
          },
        ],
      }),
      true,
    );
    expect(html).toContain("32～34");
    expect(html).toContain("温凉水冲洗脸部");
    expect(html).not.toContain("下限");
    expect(html).not.toContain("上限");
  });

  it("展开态给出这张卡出自哪一篇，并能跳", () => {
    const html = render(
      <CardView
        card={makeCard({ articlePath: "the-savvy-life-manual/body-care/tears.md" })}
        mode="normal"
        userTags={[]}
        done={false}
        streakDays={0}
        onToggle={() => {}}
        expanded
        onExpand={() => {}}
        onOpenArticle={() => {}}
      />,
    );
    expect(html).toContain("出自");
    expect(html).toContain("lg-linkbtn");
  });

  it("疾病卡不给盖章，普通卡给", () => {
    expect(view(makeCard(), false)).toContain("标记完成");
    const html = render(
      <CardView
        card={makeCard()}
        mode="normal"
        userTags={[]}
        done={false}
        streakDays={0}
        onToggle={() => {}}
        expanded={false}
        onExpand={() => {}}
        readOnly
      />,
    );
    expect(html).not.toContain("标记完成");
  });

  it("展开态尾部有回到清单的出口（U4）", () => {
    expect(view(makeCard(), true)).toContain("收起");
  });

  it("「做什么」被截断时，展开态要能读到完整提醒（D2：截掉的那半句不许消失）", () => {
    const long = "先准备，再依次做脸部、眼周、足部，全程从四肢末端往锁骨方向轻抚，每处重复四次";
    const card = makeCard({ remind: { text: long, quote: long } });
    const collapsed = view(card, false);
    expect(collapsed).toContain("…"); // 收起态确实截断了
    const open = view(card, true);
    expect(open).toContain("轻抚，每处重复四次"); // 展开态读得到被截掉的后半句
  });

  it("警示符号不用 ⚠ 字符（安卓上会渲染成彩色 emoji）", () => {
    const html = view(makeCard(), false);
    expect(html).not.toContain("⚠");
    expect(html).toContain("<svg");
  });
});

/**
 * 卡上能设自己的提醒（用户问过「卡片在哪设置定时提醒」）。
 *
 * 收起的卡上不摆提醒那一行 —— 提醒是展开后才用的东西，
 * 收起态只留动作、用量和安全提示。
 */
describe("「做什么」与名重复时", () => {
  const dup = {
    id: "limit-alcohol",
    name: "每天酒精不超过 20～25 克",
    remind: { text: "每天酒精不超过 20～25 克", quote: "…" },
  };

  it("收起态不把同一句话说两遍", () => {
    const html = view(makeCard(dup), false);
    expect(html.replace(/<[^>]+>/g, "").match(/每天酒精不超过 20～25 克/g)).toHaveLength(1);
  });

  it("展开态由标题保留完整原句，不再重列做什么", () => {
    const html = view(makeCard(dup), true);
    expect(html).not.toContain("做什么");
    expect(html.replace(/<[^>]+>/g, "").match(/每天酒精不超过 20～25 克/g)).toHaveLength(1);
  });

  it("步骤排在用量之前，同一句提醒、说明和就医提示都只出现一次", () => {
    const text = "用温水洗净双手";
    const html = view(makeCard({
      remind: { text: text + "。" },
      steps: [{ text }],
      effect: { text },
      notices: [{ text: "及时就医", level: "seek-care" }],
      dose: [{ value: 10, unit: "秒", what: "清洗时长" }],
    }), true);
    expect(html.match(/用温水洗净双手/g)).toHaveLength(1);
    expect(html.match(/及时就医/g)).toHaveLength(1);
    expect(html.indexOf("及时就医")).toBeLessThan(html.indexOf(text));
    expect(html.indexOf(text)).toBeLessThan(html.indexOf("<details"));
    expect(html.indexOf("<details")).toBeLessThan(html.indexOf("清洗时长"));
  });

  it("没有步骤的自定义习惯直接显示做法，不生成空白折叠区", () => {
    const html = view(makeCard({
      customName: "读书", remind: { text: "读完一章" }, steps: [], cautions: [],
    }), true);
    expect(html).toContain("读完一章");
    expect(html).not.toContain("怎么做");
    expect(html).not.toContain("<details");
  });
});

describe("剂量里的「约」", () => {
  it("原文是近似值时，屏上写「约」而不是把近似说成定值", () => {
    const html = view(
      makeCard({
        dose: [
          {
            value: 5,
            unit: "次",
            what: "来回轻洗",
            approximate: true,
            quote: "来回轻柔地洗约 5 次",
          },
        ],
      }),
      false,
    );
    expect(html).toContain("约 5 次");
  });

  it("没有标记的就不带「约」", () => {
    const html = view(
      makeCard({ dose: [{ value: 5, unit: "次", what: "来回轻洗", quote: "来回轻柔地洗 5 次" }] }),
      false,
    );
    expect(html).toContain("5 次");
    expect(html).not.toContain("约 5 次");
  });
});

describe("卡上的提醒那一行", () => {
  function withReminders(reminders: Reminder[], expanded = true): string {
    return render(
      <CardView
        card={makeCard()}
        mode="normal"
        userTags={[]}
        done={false}
        streakDays={0}
        onToggle={() => {}}
        expanded={expanded}
        onExpand={() => {}}
        reminders={reminders}
        onRemindersChange={async () => {}}
      />,
    );
  }

  it("展开态有「提醒」那一行，没设时给一颗「设提醒」的键", () => {
    const html = withReminders([]);
    expect(html).toContain("提醒");
    expect(html).toContain("设提醒");
  });

  it("设过了就显示时间与「改」", () => {
    const html = withReminders([
      {
        id: "card:tears",
        cardId: "tears",
        label: "睑缘的清洁",
        mode: "daily",
        time: "08:30",
        on: true,
      },
    ]);
    expect(html).toContain("每天 08:30");
    expect(html).toContain("改");
  });

  it("收起态不摆提醒那一行", () => {
    const html = withReminders([], false);
    expect(html).not.toContain("设提醒");
  });
});
