/**
 * 操作清单的显示文案。首项是来源步骤 ID，后面每句单独显示一行。
 * 只写 ID 时沿用原句。解释和对照表可以只保留在原步骤里。
 * version 绑定已审核的来源版本，不能用旧文案覆盖重新导入或修订的卡。
 */
import type { Card } from "./cards/load.ts";
import { manualGuides } from "./manual-guides.ts";

export interface Guide {
  /** 拆句后计时或图片对应的行号（从 0 开始），默认跟随最后一句。 */
  bind?: Record<string, number>;
  version: string;
  intro?: [stepId: string, text: string];
  actions: [stepId: string, ...lines: string[]][];
}

export const stepGuides: Record<string, Guide> = {
  ...manualGuides,
  "morning-light": {
    version: "6307cdb08bcc1223",
    actions: [
      ["outdoor", "走到户外，或站在窗边让光照到脸上。"],
      ["timing", "起床后 3 小时内，在 2500 Lux 以上的光线下至少照 15 分钟。"],
      ["split", "也可以在这 3 小时内分次照。"],
    ],
  },
  "eyelid-clean": {
    version: "1b11dc572307518b",
    intro: ["timing", "建议洗脸后或洗澡时做。"],
    actions: [
      ["wash-hands", "先洗净双手。", "用温水打湿指尖，沿睫毛根部轻轻来回洗约 5 次。"],
      ["cotton-pad", "也可用温水打湿眼周专用化妆棉，轻洗约 5 次。"],
    ],
  },
  "face-wash": {
    version: "dde1af3160535a74",
    actions: [
      ["lather-prep", "洗净双手，手心微凹，取洁面乳。"],
      ["lather", "先搓起泡，再画圈打出绵密泡沫，约需 1 分 30 秒到 2 分钟。"],
      ["order", "用绵密泡沫依次在额头、脸颊和鼻筋轻轻打圈，尽量别让手碰到脸。"],
      ["rinse", "用 32～34 ℃ 的温凉水冲洗脸部。"],
      ["dry", "用毛巾轻轻吸干水分，不要来回擦。"],
      ["moisturize", "涂上爽肤水或保湿霜。"],
    ],
  },
  "breakfast-protein-timing": {
    version: "de6d7e9b1a4e5d8a",
    actions: [
      ["compare-three-meals", "对照三餐，找出蛋白质吃得最少的一餐。"],
      ["spread-protein-evenly", "早餐也要吃够蛋白质，三餐尽量吃得均匀。"],
    ],
  },
  "vitamin-d-sun-exposure": {
    version: "337de664b16608e9",
    actions: [
      ["check-nies-data", "到国立环境研究所网站查看当地适合晒太阳的时间和晒斑、皱纹风险时间。"],
      ["set-local-duration", "根据当地的紫外线量决定晒多久。"],
    ],
  },
  "sunscreen-reapply": {
    version: "d15b1024c9090abb",
    actions: [
      ["sunscreen-reapply-regularly", "如果还需要防晒，涂后约 2～3 小时补涂。"],
    ],
  },
  "daytime-baihui": {
    version: "7338a6f81b8fb2c2",
    actions: [
      ["locate-baihui", "找到两耳最高点的连线与鼻梁中线的交点，在这里按百会穴。"],
    ],
  },
  "nasal-rinse": {
    version: "d98d9171c58fe509",
    actions: [
      ["prepare-saline", "取 250 毫升约 38 ℃ 的温水，溶入约 2 克食盐，浓度约 0.8%。"],
      ["posture", "上身前倾，边发“啊——”声边冲洗，左右鼻孔各洗 2 次。"],
      ["blow-nose", "轻轻擤出残留的盐水和鼻涕。"],
    ],
  },
  "pre-sleep-hot-bath": {
    version: "f93e753fe13ce6a1",
    actions: [
      ["schedule-before-bed", "睡前 1～2 小时，把水温调到 40～42.5 ℃。"],
      ["ten-minute-bath", "泡澡时间可短至 10 分钟。"],
    ],
  },
  "evening-neiguan": {
    version: "d95255d112563864",
    actions: [
      ["locate-neiguan", "从手腕横纹往里量约三指宽，按这里的内关穴。"],
    ],
  },
  "sunscreen-circle-application": {
    version: "1099cad208aac54c",
    actions: [
      ["sunscreen-take-amount", "把平时用量的防晒霜挤在手上。"],
      ["sunscreen-dot-five-areas", "点在额头、两颊、鼻尖和下巴共 5 处。"],
      ["sunscreen-circle-blend", "打圈抹匀，不留涂抹纹。"],
      ["sunscreen-gentle-detail", "眼周、鼻梁用指尖顺着纹路轻轻带过。"],
      ["sunscreen-blend-full-face", "把防晒霜均匀抹开到全脸。"],
      ["sunscreen-repeat-sequence", "再涂一遍，共涂 2 遍。"],
    ],
  },
  "brush-teeth": {
    version: "a52b6813d5dfa6a2",
    actions: [
      ["grip-pen", "像握笔一样轻握牙刷。"],
      ["grip-end", "也可以轻轻握住牙刷末端。"],
      ["tape-mark", "可在刷柄末端贴上醒目的胶带，提醒自己握在哪里。"],
    ],
  },
  "floss": {
    version: "e607ca6332f0004d",
    actions: [
      ["wrap", "取一段牙线，两端分别缠在左右手中指上。"],
      ["tension", "用拇指和食指绷直牙线。"],
      ["slide-in", "像拉锯一样轻轻滑入牙缝，轻放在牙龈上。"],
      ["c-shape", "让牙线呈 C 形贴住牙面，从牙根向牙冠提拉刮擦。"],
      ["all-gaps", "按顺序清理每个牙缝，别漏掉最后一颗牙朝向口腔最里侧的那一面。"],
    ],
  },
  "moisturize-3t": {
    version: "cf17fa3743129dec",
    actions: [
      ["amount", "沿食指末端指节挤一条保湿霜，这就是 1 FTU，够涂两掌大的皮肤。"],
      ["amount-by-part", "按图取量，图中的“背中”包括后背和臀部。"],
      ["circle", "轻轻打圈，把保湿霜铺开。"],
      ["thirty", "每个部位建议涂抹 30 次。"],
      ["gentle", "动作放慢、放轻，面部建议减少次数。"],
    ],
  },
  "vascular-stretch": {
    version: "1ff4c94084ae451b",
    intro: ["rest", "每个动作两脚各做 2 回，每回 30 秒，换动作时休息约 30 秒。"],
    actions: [
      ["knee-back", "一脚前伸，双手扶膝，重心稳稳前压。"],
      ["heel", "正坐，双手撑在身前，一脚向后伸，背挺直、目视前方，脚跟感到拉伸。"],
      ["thigh-front", "坐下伸直双腿，双手向后撑地，一脚向后弯，目视前方。"],
      ["calf", "端坐，立起一膝，双手撑住重心，稳稳向前压，脚跟不离地。"],
      ["hip", "仰卧，双手抱住一侧膝盖，头不抬起，感受臀部拉伸。"],
    ],
  },
  "iron-daily-three-mg-plan": {
    version: "6696f33f596dfe65",
    actions: [
      ["replace-rice-with-brown-rice", "早餐和晚餐用糙米饭替代白米饭。"],
      ["add-roasted-sweet-potato", "下午加餐吃一个烤红薯（200 g）。"],
      ["pair-vitamin-c", "吃绿卡食物时，搭配一张富含维生素 C 的黄卡。"],
    ],
  },
  "bee-breathing": {
    version: "22acb9c82b19ac1e",
    actions: [
      ["relax", "放松身体，闭上嘴。"],
      ["hum", "呼气时发出蜜蜂一样的“嗯～”声。", "气息不足时，放松并吸气。"],
      ["cover-senses", "想专注听呼吸声，可用拇指按住耳朵，其余四指捂住眼睛。"],
      ["chest", "也可把手掌贴在胸骨上，感受呼吸带来的振动。"],
    ],
  },
  "lymph-drainage": {
    version: "dfc313abdc9e3562",
    actions: [
      ["shoulder-rotation", "前后转动肩膀 4 次。"],
      ["clavicle-circles", "手放在锁骨凹陷处，画圈 4 次。"],
      ["ear-circles", "食指和中指夹住耳朵，双手并拢画圈 4 次。"],
      ["ear-to-clavicle", "从耳朵向锁骨轻轻按摩 1 次。"],
      ["cheek", "手掌贴脸颊，从鼻子向耳朵轻抚 4 次。"],
      ["forehead", "手掌贴额头，向耳朵轻抚 4 次。"],
      ["chin", "拇指垫在下巴下方，沿下颌线轻抚 4 次。"],
      ["face-finish", "再从耳朵按摩到锁骨 1 次。"],
      ["neck", "从上到下轻抚整个颈部 4 次。"],
      ["neck-finish", "再从耳朵按摩到锁骨 1 次。"],
      ["eye-upper-lid"],
      ["eye-ball-rotation"],
      ["eye-upper-socket"],
      ["eye-lower-inner"],
      ["eye-lower-socket"],
      ["eye-lower-outer"],
      ["abdominal-breathing", "用鼻子慢慢吸气，再用嘴缓缓呼气，重复 4 次。"],
      ["groin-circles", "双手并拢，在腹股沟画圈按摩 4 次。"],
      ["thigh-inner", "从膝盖内侧向腹股沟轻抚 4 组，逐渐加长距离。"],
      ["thigh-outer", "从膝盖外侧抚至内侧，再向腹股沟轻抚，共 4 组。"],
      ["behind-knee", "双手在膝盖后方画圈按摩 4 次。"],
      ["calf", "从脚踝向膝盖按摩 4 组，逐渐增加与腹股沟的距离。"],
      ["whole-foot", "从脚尖逐渐按摩到腹股沟，共 4 组。"],
    ],
  },
  "jaw-muscle-massage": {
    version: "d9bc3dc5d98a7563",
    actions: [
      ["jaw-circle-massage", "上下牙分开，用指尖按住咬肌，打圈按摩 10 秒，力度以轻微疼痛为宜。"],
      ["jaw-open-hold", "仰起脸张大嘴，保持 5 秒，张嘴困难时可改为噘嘴。"],
      ["jaw-schedule", "每组循环 3 次，建议早晚各做 3 组。"],
    ],
  },
  "heel-raise": {
    version: "11c0547036e35ea5",
    actions: [
      ["support", "如果站不稳，先用手扶住桌椅。"],
      ["prep", "身体挺直，踮起脚尖，双手可放体侧或向上伸展。"],
      ["drop", "放松双脚，让脚跟自然落下，膝盖不要弯曲。"],
      ["count", "每天连贯快速地做 50 次，全程约 90 秒。"],
    ],
  },
  "toe-exercise": {
    version: "8bd62a6a542f12b4",
    actions: [
      ["prep", "刚开始可坐在椅子上，脚跟着地，脚趾稍微抬起。"],
      ["open-close", "慢慢蜷起脚趾，再慢慢张开，每天至少做 15 次。"],
      ["assist", "蜷不拢就用手帮忙，张不开就把手指插进脚趾间辅助。"],
      ["towel", "也可练习用脚趾把毛巾拉向自己。"],
    ],
  },
  "brisk-walk-weekly-sixty-minutes": {
    version: "4ac5392d87eae6f5",
    actions: [
      ["brisk-walk-three-plus-three", "用感觉“有点吃力”的速度快走 3 分钟。", "再正常走 3 分钟，合起来算 1 组。"],
    ],
  },
  "chair-squat-rainy-day": {
    version: "a6014c203b839cdd",
    actions: [
      ["chair-squat-setup", "双手握住毛巾，站在椅子前，双脚与肩同宽。"],
      ["chair-squat-sit", "双手前伸，用 4 秒坐下，膝盖不要往前顶。"],
      ["chair-squat-stand", "用 4 秒站起来。"],
    ],
  },
  "four-action-breathing-stretch-routine": {
    version: "c6ac26f21aed2910",
    actions: [
      ["shoulder-circle-lift", "双脚打开与肩同宽。", "用鼻子深吸气时耸肩，用嘴缓缓呼气时放下双肩，大幅转肩画圈。"],
      ["inhale-stretch-left-right", "头向一侧倾，另一侧手斜向下伸，同时深吸气。", "缓缓呼气回到原位，再换边做。"],
      ["inhale-stretch-rounded-back", "双手在身前十指交叉，深吸气时弓背。", "缓缓呼气，回到原位。"],
      ["exhale-stretch-chest-open", "双手在腰后交叉伸展，缓缓呼气时挺胸，肩胛骨向中间靠拢。", "缓缓吸气，回到原位。"],
    ],
  },
  "knee-gentle-stretch": {
    version: "d2f94e1c3c800b86",
    actions: [
      ["stretch-stand", "直立站稳，双手自然下垂。"],
      ["stretch-bend-knee", "轻轻屈膝，弯曲不超过 90 度，一个来回约 2～3 秒。"],
      ["stretch-hold", "保持 1 分钟。"],
      ["stretch-repeat", "早、中、晚各做一次，膝盖疼就停下休息。"],
    ],
  },
  "daily-breathing-meditation": {
    version: "44a815c6929a088a",
    actions: [
      ["comfortable-breathing", "选个舒服的姿势，自然呼吸。"],
      ["body-sensation", "留意腹部和身体随呼吸鼓起、收缩的感觉。"],
      ["notice-thought-return-breath", "察觉到自己走神时，把注意力带回呼吸。"],
      ["no-self-blame", "不要责怪自己。"],
    ],
  },
  "arrectus-pili-stretch": {
    version: "3a4e3db90d3223e8",
    actions: [
      ["thumb-slide", "拇指沿下颌骨向上滑到颞部。"],
      ["lift-cheek", "从下巴下方托起脸颊，提拉至覆盖眼周，保持 6 秒。"],
      ["press-temple", "横向移到颞部，按压 6 秒。"],
      ["lift-from-collarbone", "从锁骨向上提拉至颞部，另一只手同时向下伸。"],
    ],
  },
  "daily-acupressure-when-pain-free": {
    version: "fba064ad1db1daca",
    actions: [
      ["press-during-pain-free-time", "完全不痛、没有症状时也按穴位。"],
    ],
  },
  "scheduled-toilet-visits": {
    version: "27591ef3c8c354df",
    actions: [
      ["set-two-fixed-times", "早晚各去一次厕所，即使没有便意也去，每次以 3 分钟为目标。"],
      ["go-after-meal", "尽量安排在早餐和晚餐后 30 分钟。"],
      ["use-evening-slot-without-breakfast", "早上吃不了早餐，也可选晚上放松时去。"],
      ["strain-gently", "如厕时只轻轻用力，控制在 3 分钟左右。"],
      ["continue-without-success", "即使排不出来，也请连续坚持 2 周。"],
    ],
  },
  "daily-protein-target": {
    version: "a2d08cfee76146bb",
    actions: [
      ["pair-protein-sources", "每餐搭配动物性和植物性蛋白质。"],
      ["convert-foods-to-points", "用「かん・たん卡」把常吃的食物换算成点数。"],
      ["complete-three-colors", "每餐凑齐黄、红、绿三色，再补足点数最低的一餐。"],
    ],
  },
  "calculate-daily-protein-intake": {
    version: "bbb346a66ac0e2d8",
    actions: [
      ["calculate-protein-target", "用体重（kg）乘以 1.0～1.2，估算每天需要的蛋白质克数。"],
      ["convert-weight-to-grams", "例如体重 50 kg，每天约 50～60 g。"],
      ["eat-balanced-meals", "一天吃三餐，每餐搭配主食和配菜。"],
    ],
  },
  "daily-omega-3-oil": {
    version: "38b55d95304d0fca",
    actions: [
      ["c1-drink-or-mix", "每天取 1 茶匙紫苏油或亚麻仁油。", "可直接喝、调成沙拉酱，或加进咖啡、酸奶、麦片里。"],
    ],
  },
  "chocolate-daily-intake": {
    version: "20b61faeca8da8af",
    actions: [
      ["daily-amount-timing", "每天取 5 颗巧克力（25 g），分早、中、晚三次吃。"],
      ["daily-slow-eating", "每次小口慢慢吃。"],
    ],
  },
  "daily-two-green-kiwis": {
    version: "6d0cb9522ec991b0",
    actions: [
      ["eat-two-green-kiwis", "每天吃 2 个绿色猕猴桃，连续吃 2 周。"],
    ],
  },
  "daily-water-and-milk": {
    version: "bd416eb139740755",
    actions: [
      ["drink-enough-water", "按今天的饮水目标喝水。"],
      ["choose-milk-or-yogurt", "再安排一杯低脂牛奶。"],
    ],
  },
  "vitamin-d-fish-intake": {
    version: "46f1609ba9d33532",
    actions: [
      ["choose-fish", "雨雪天出不了门时，可以吃秋刀鱼、三文鱼等鱼类。"],
      ["cook-fish", "烤着吃或炸着吃都可以。"],
    ],
  },
  "follow-three-principles": {
    version: "2c2a100ff13a33c2",
    actions: [
      ["read-circled-score", "先看卡片左上角的圆圈数字，确认对应分量的膳食纤维量。"],
      ["add-extra-fiber", "在原有饮食基础上，每天额外补充 6 g 膳食纤维。"],
      ["choose-fermented-card", "每天至少选一张金边的“发酵卡”，例如纳豆、黄豆粉、牛油果或香蕉。"],
      ["rotate-different-foods", "分数相同的食材轮换着吃。"],
    ],
  },
  "potassium-daily-target": {
    version: "40b8e0159e5992bd",
    actions: [
      ["potassium-daily-calculate", "每张钾卡按 300 mg 计算。", "每天在正餐里搭配至少 4 张卡，4 张共 1200 mg。"],
    ],
  },
  "reduce-total-not-spread-risk": {
    version: "a56077d8505f48cd",
    actions: [
      ["set-reduction-goal", "减少饮酒总量，不要只把酒分开喝。"],
      ["reject-safe-amount-claim", "不存在一个喝多少就安全的量。"],
    ],
  },
  "calculate-pure-alcohol-intake": {
    version: "f48bfe4bd7cfed38",
    actions: [
      ["read-can-label", "查看罐装啤酒或 chuhai 背面的纯酒精量。"],
      ["compare-risk-threshold", "算出每天平均摄入的纯酒精量，再对照风险提示。"],
    ],
  },
  "single-leg-stand": {
    version: "5e7b89cd35c002a9",
    actions: [
      ["single-leg-prepare", "先找好能扶稳的墙或牢固的椅子，以防跌倒。"],
      ["single-leg-supported", "单脚站不稳时，轻扶椅子练习。"],
      ["single-leg-position", "睁开眼，一只脚抬高约 5 cm，站得稳时可双手叉腰。"],
      ["single-leg-align", "让支撑脚的大脚趾根部、肚脐和鼻尖连成一条直线。"],
      ["single-leg-hold", "保持 30 秒到 1 分钟，再换另一只脚。"],
    ],
  },
  "calf-raise": {
    version: "f43b2160d006e17b",
    actions: [
      ["calf-prepare", "先找好能扶稳的地方，用椅子时要确认椅子稳固。"],
      ["calf-support", "手轻搭在椅背上。"],
      ["calf-stance", "双脚分开与肩同宽，脚尖朝前。"],
      ["calf-lift", "垂直向上抬起脚跟。"],
      ["calf-tempo", "慢慢抬起和放下脚跟，每侧约 3 秒。"],
      ["calf-set-count", "每组做 10 次，按体力调整。"],
      ["calf-easier", "想省力些，脚跟可以抬低一点。"],
      ["calf-stronger", "想加大难度，可扶稳扶手或墙，站在台阶上把脚跟压得更低。"],
    ],
  },
  "squat": {
    version: "fc456b562a8952df",
    actions: [
      ["squat-stance", "双脚分开比肩略宽，脚尖朝前。"],
      ["squat-arms", "两臂前伸，保持平衡。"],
      ["squat-trunk", "稳住躯干，背挺直，骨盆前倾，慢慢蹲下。"],
      ["squat-depth", "中等强度时屈膝约 90 度，想加大强度可蹲到大腿接近平行于地面。"],
      ["squat-set-count", "慢慢站起，每组做 10 次，按体力调整。"],
      ["squat-daily", "平时坐下和起身时也可以放慢速度练习。"],
      ["squat-chair", "用椅子练习时，臀部快碰到椅面就停住，保持 10 秒再站起。"],
    ],
  },
  "hip-rotation": {
    version: "bd8b0b0eb164e618",
    actions: [
      ["hip-rotation-setup", "屈膝仰卧，双脚分开约一拳宽。", "把双手掌垫在腰背下方。"],
      ["hip-rotation-open", "呼气，双脚向外打开，保持手掌受力不变。"],
      ["hip-rotation-return", "吸气，回到原位。"],
    ],
  },
  "swan": {
    version: "80532b29edabb428",
    actions: [
      ["swan-setup", "俯卧，手掌撑地，手肘朝上。"],
      ["swan-extend", "呼气，双手轻压地面，胸部向前上方抬起，肋骨以下保持贴地。"],
      ["swan-gaze", "抬胸时，视线随之向双手前方的远处延伸。"],
      ["swan-return", "深吸一口气，呼气时回到原位。"],
    ],
  },
  "posterior-reverse-lunge": {
    version: "e3c607d8b96fb036",
    actions: [
      ["reverse-lunge-step-back", "一脚后跨一步，重心随之后移，前膝对齐脚踝。", "后膝下沉，接近地面但不触地。"],
      ["reverse-lunge-push-alternate", "后脚用力推地，重心前移，再换腿做。"],
    ],
  },
  "anterior-abdominal-core": {
    version: "dc501797c080186b",
    actions: [
      ["abdominal-lift-core", "仰卧抬膝，抬起上身时下背压地，再稍抬臀部，保持 5 秒后还原。"],
    ],
  },
  "knee-ankle-cross": {
    version: "30b4fe4e16bdaa26",
    actions: [
      ["ankle-sit", "坐在椅子上，挺直背部。"],
      ["ankle-cross-feet", "右脚在后、左脚在前，交叉脚踝。"],
      ["ankle-press", "两只脚踝相互用力对压，不用手，始终让一条腿贴地。"],
      ["ankle-hold", "保持 6 秒。"],
      ["ankle-switch", "换边再做 6 秒，可以更久，每天至少做 1 次。"],
    ],
  },
  "cross-legged-hip-stretch": {
    version: "0817784ee884afb9",
    actions: [
      ["set-cross-legged-position", "坐下，把一侧脚踝搭在另一条腿上，脚保持水平。", "双手握拳，叠放在小腿上。"],
      ["lean-forward-and-hold", "挺直背，胸口慢慢靠近拳头，直到臀部和大腿后侧有拉伸感。", "慢慢数 5 秒，再换边。"],
    ],
  },
  "shoulder-cuff-training": {
    version: "cf5698cf94f03372",
    actions: [
      ["cuff-fan-exercise", "腋下夹住折好的毛巾，固定手肘，手握扇子。", "手肘不动，手腕伸直，用手臂把扇子向外拉到最开，再轻轻扇动。"],
      ["cuff-abdominal-press", "接着把毛巾卷成团放在腹部，双手叠放在上面。", "保持手肘不动，双手轻压毛巾。"],
    ],
  },
  "chin-ball-exhale-press": {
    version: "56db9beb8c52fa5f",
    actions: [
      ["ball-placement", "把橡胶球放在下巴和锁骨之间，也可以用卷到合适大小的浴巾代替。"],
      ["ball-exhale-press", "用鼻子或嘴巴呼气，同时按压球，保持 5 秒。"],
    ],
  },
  "store-whole-apple": {
    version: "910b0819dd8f94d6",
    actions: [
      ["wrap-apple", "用微湿的报纸或厨房纸包住苹果。"],
      ["bag-and-deflate", "装进塑料袋，排出袋内空气。"],
      ["secure-bag", "袋口绕约 2～4 圈，松松扎好。"],
      ["refrigerate-apple", "放进冰箱，最好放在低温冷藏室。"],
    ],
  },
  "three-step-freezing-prep": {
    version: "b153b3b2d47b20b8",
    actions: [
      ["wash-before-freezing", "用清水彻底洗净果蔬。"],
      ["peel-before-freezing", "洋葱、橙子、菠萝等皮不能吃又难剥的果蔬，先去皮。"],
      ["cut-large-produce", "大个的果蔬可以切成小块。"],
      ["seal-before-freezing", "用保鲜膜裹紧或装进密封袋，再放进冷冻室。"],
    ],
  },
  "ultra-slow-blink-four-steps": {
    version: "e69fcce3822c43dc",
    actions: [
      ["choose-timing", "选猫放松的时候，避开玩耍、快吃饭或快睡着的时候。"],
      ["draw-eyesight", "叫猫的名字，让它看着你。"],
      ["blink-speed", "慢慢闭眼再睁开，一次用 3 秒。"],
      ["repeat-blink", "连做 3 次。"],
    ],
  },
  "good-humming-steps": {
    version: "5b129c2c0433fbfd",
    actions: [
      ["upright-posture", "站直，让耳朵对齐肩膀，下巴微收。"],
      ["long-breath", "吸气时撑开两侧肋骨，保持这个感觉慢慢呼气，目标是呼满 30 秒。"],
      ["open-throat", "喉咙深处留出约一个鹌鹑蛋的空间，嘴略微噘起。"],
      ["find-vibration", "手放在后颈和鼻子上，哼出“嗯——”声。", "调整音高，找到手上感到振动最强的音。"],
    ],
  },
  "straw-phonation": {
    version: "c8beba5710808c36",
    actions: [
      ["blow-through-straw", "往瓶中加水，把吸管插到水面下约 1～2 cm。"],
      ["easy-pitch", "用舒服的音高，一边往吸管里吹气，一边发“呜——”声。"],
      ["vary-pitch", "习惯后，试着把声音从低到高、从高到低地变化。"],
    ],
  },
  "measure-personal-pillow-height": {
    version: "dee743b90bd90a8d",
    actions: [
      ["prepare-adjustable-tool", "准备一条毛巾毯和一张短硬绒玄关垫，垫子厚约 1 cm、大小约 60 × 90 cm。"],
      ["measure-on-own-bed", "在平时睡觉的床上测量。"],
      ["fold-adjustable-layers", "把玄关垫折成三折，压实折痕。", "把毛巾毯像折扇一样来回折好，叠在垫子上。"],
      ["set-base-height", "用手压住量高度，男性从 7.5 cm、女性从 6.0 cm 开始，逐层微调。"],
      ["check-supine-position", "枕头抵到肩膀，稳稳托住头，确认呼吸顺畅、后脑不硌也不硬。"],
      ["check-side-position", "双手交叉放在胸前，侧躺时下侧肩膀略向前，避免受压。", "确认下巴、鼻子和额头的连线与床面平行。"],
      ["check-turning-position", "屈膝，左右各翻身一次，检查肩和腰能否一起顺畅转动。"],
    ],
  },
  "scheduled-micro-break": {
    version: "b05edf899b0f13ab",
    actions: [
      ["set-break-timer", "设个计时器，每 30 分钟到 1 小时休息一次。"],
      ["change-during-break", "换件事做，比如伸个懒腰或跟同事聊几句。"],
    ],
  },
  "one-minute-mindful-activity": {
    version: "4218caaf54798c1d",
    actions: [
      ["attention-now", "把注意力放在手头这件事上。"],
      ["use-five-senses", "用五感留意当下的感受。"],
      ["daily-sensory-detail", "比如泡茶时，闻一闻茶香，看看茶汤颜色怎么变。"],
      ["no-value-judgment", "不评判好坏，也不判断自己喜不喜欢。"],
      ["one-minute-counts", "练 1 分钟也可以。"],
    ],
  },
};

/** 只为匹配的版本生成显示顺序。原步骤仍完整保留，图片和计时仍由原步骤提供。 */
export function guideFor(card: Card) {
  const guide = stepGuides[card.id];
  if (!guide || guide.version !== card.review?.hash) return undefined;
  function sourceIndex(id: string) {
    const source = card.steps.findIndex((s) => s.id === id);
    if (source < 0) throw new Error(`${card.id} 找不到操作来源 ${id}`);
    return source;
  }
  return {
    intro: guide.intro && { source: sourceIndex(guide.intro[0]), text: guide.intro[1] },
    actions: guide.actions.map(([id, ...lines]) => ({ source: sourceIndex(id), lines, bind: guide.bind?.[id] })),
  };
}
