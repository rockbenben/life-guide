import type { Guide } from "./step-guides.ts";

// 已发布的其他动作、烹饪参考和疾病要点。未改动的行只引用原步骤 ID。
export const manualGuides: Record<string, Guide> = {
  "abdominal-pain-autonomic-training": {
    version: "ee13bc5364d5cb66",
    actions: [
      ["prepare-room", "在光线昏暗的房间坐下，松开腰带，放松腰背，双手放在膝上。"],
      ["opening-mantra", "闭眼反复默念「心情正悠然平静、慢慢安定下来」。"],
      ["muscle-focus", "专注惯用手，反复默念「右手（或者左手）软绵绵的，非常沉重」。"],
      ["muscle-order", "依次换另一只手、右脚、左脚，直到手脚都感到沉重。"],
      ["temperature-focus", "回到惯用手，反复默念「右手（或者左手）暖暖的，非常温热」。"],
      ["temperature-order", "按刚才的顺序重复，直到手脚都感到温热。"],
      ["elimination", "闭眼伸个大懒腰，再反复用力握拳、松开。"],
    ],
  },
  "abdominal-pain-autonomic-training-safety": {
    version: "613b2556217a9c65",
    actions: [
      ["screen-contraindications", "心脏病、糖尿病或精神分裂症等精神疾病患者自行练习可能加重症状，请勿自行练习。", "有基础疾病或身心障碍，先咨询医生。"],
      ["consult-for-unexplained-pain", "腹痛也可能有其他严重病因，先咨询家庭医生，别自行判断。"],
    ],
  },
  "press-acupoints-basics": {
    version: "efc2518ed0ea807b",
    actions: [
      ["find-sensitive-point", "用手指向四周摸，找到最敏感的点。"],
      ["set-comfortable-pressure", "力度以「有点痛、按完舒服」为准。"],
      ["press-and-release-slowly", "缓慢加力，感到舒服时保持 3 秒，再慢慢松开。"],
    ],
  },
  "acupressure-by-symptom": {
    version: "cd9f8d54c2f97047",
    actions: [
      ["fatigue"],
      ["lower-back", "腰痛：肾俞——沿腰线，在脊椎两侧两指处；不好按的时候，可以在地板上放个网球之类，躺上去压。", "委中——膝关节背面正中附近。"],
      ["shoulder-stiffness", "肩部僵硬：肩井——脖子根部与肩端的中点附近。", "合谷——拇指与食指的手骨交叉处、偏向食指的那个凹陷。"],
      ["stress", "压力：内关——手腕横纹往里约三指处。", "百会——两耳最高点连成的线，与鼻梁中线交汇处。"],
      ["cold-sensitivity"],
    ],
  },
  "safe-acupressure-and-care": {
    version: "ab0d3d14b8852de7",
    actions: [
      ["seek-care-for-warning-signs"],
      ["control-pressure"],
    ],
  },
  "daily-movement-control-plan": {
    version: "eea8806895e7b190",
    actions: [
      ["plan-professional-practice"],
      ["plan-core-rule", "固定腰部，只活动胸部和髋关节。"],
      ["plan-split-schedule", "一次做不完可分次做，比如早上做前 4 个，晚上做后 3 个。"],
    ],
  },
  "get-professional-guidance": {
    version: "9102108ae03b6bcf",
    actions: [
      ["guidance-find-clinic", "找有理疗师做康复治疗的骨科门诊。"],
      ["guidance-classify-pain", "请医生判断腰痛类型。"],
      ["guidance-learn-method", "由医生或理疗师确认适合后，再跟着学动作。"],
    ],
  },
  "bath-temperature-duration": {
    version: "1ba88f616a3e5d85",
    actions: [
      ["follow-safety-limit", "水温在 41℃ 以下时，最多泡 10 分钟。"],
      ["avoid-42c-10min"],
      ["adjust-time-by-temperature"],
    ],
  },
  "bath-safety-basics": {
    version: "013114ffdd079e77",
    actions: [
      ["avoid-after-meal-alcohol-medicine", "避开刚吃完饭、喝酒后和服药后。"],
      ["warm-changing-room", "提前暖好更衣间和浴室。"],
      ["notify-household", "入浴前告诉同住的人。"],
      ["hydrate-around-bath", "泡澡前后都要补水。"],
      ["split-short-bath", "可以分几次泡，中途冲洗身体或出浴缸休息。"],
      ["stand-slowly", "出浴缸时别猛地站起来。"],
    ],
  },
  "post-bath-rinse-rise": {
    version: "d095c3dc8bfd574e",
    actions: [
      ["cold-rinse-hair-face", "泡完用冷水冲淋头发和脸。"],
      ["wait-before-standing", "不要立刻起身。"],
    ],
  },
  "buttocks-training-selection": {
    version: "c5a1d4d863e84db3",
    actions: [
      ["select-tilt", "背靠墙站，头、臀部和脚跟贴墙，检查腰后空隙。", "手册用能放进拳头和只能放进手掌分别提示前倾和后倾。"],
      ["select-matching-routine", "前倾做提臀 20 下、腹肌训练 10 下。", "后倾做后弓步每侧 20 次、髂腰肌训练每侧 10 次、肩带拉伸 10 次。", "也可练大步走，目标步幅 65 厘米。"],
    ],
  },
  "pelvis-wall-self-check": {
    version: "c43ec17f40462a8c",
    actions: [
      ["wall-contact", "头、臀部和脚跟贴墙站好。", "试试腰和墙之间能放进拳头还是手掌。"],
      ["read-anterior-tilt"],
      ["read-posterior-tilt"],
      ["train-without-diagnosis"],
    ],
  },
  "wide-step-walking": {
    version: "328ee3a558495258",
    actions: [
      ["wide-step-tighten-glutes", "收紧臀部，稳住骨盆。"],
      ["wide-step-bend-elbows", "屈肘摆臂，迈大步。"],
    ],
  },
  "neck-scarf-warming": {
    version: "48ba98f6d5fabefb",
    actions: [
      ["wear-scarf", "冬天出门前系好围巾，遮住颈部。"],
    ],
  },
  "guar-gum-breakdown-product": {
    version: "f53a6284ea006e57",
    actions: [
      ["obtain-and-read-instructions", "它的形态是经过精制后的白色粉末。", "说明书注明：药店和网上都能买到，使用前请仔细阅读包装背面的说明。"],
      ["choose-suitable-combination"],
    ],
  },
  "frailty-self-checks": {
    version: "6182eb05304db5bb",
    actions: [
      ["ring-test", "卷起非惯用腿的裤脚，脚跟着地，屈膝 90 度，身体前倾。", "用拇指和食指围成圈，拇指朝后，套住小腿最粗处。"],
      ["interpret-ring-result"],
      ["answer-checklist", "按原文的 11 项自查表，依次检查营养、口腔、运动和社交心理状况。"],
      ["classify-check", "数圈判断风险，2 个及以下为低，3～4 个为中，5 个及以上为高。"],
    ],
  },
  "frailty-exercise-safety": {
    version: "3f523a2c2a29d35f",
    actions: [
      ["hydrate-and-avoid-alcohol", "酒后不要练，运动前先补水。"],
      ["clear-ground", "清空地面，在防滑处穿防滑袜或赤脚练习。"],
      ["use-stable-support", "扶墙或稳固的桌子，椅子要选无脚轮、不能旋转的。"],
      ["choose-gentle-version", "根据状态选择常规版或温和版。"],
    ],
  },
  "frailty-persistence-and-nutrition": {
    version: "f7f09a132d1f57a0",
    actions: [
      ["fixed-time"],
      ["planned-rest"],
      ["visualize-exercise"],
      ["exercise-together"],
      ["protein-intake", "蛋白质：维持肌肉量与肌力的基础。", "摄取不足会让肌肉的量和质都下降。"],
      ["vitamin-d-intake", "可吃富含维生素 D 的鱼，也可适度晒太阳。"],
      ["varied-meals-together", "三餐搭配多种食物，尽量与人同桌用餐。"],
    ],
  },
  "check-glasses-eye-effort": {
    version: "d440ed040f72265c",
    actions: [
      ["identify-eye-effort", "即使看得清，若一天后眼酸、脖子僵硬或太阳穴疼，也要考虑眼镜是否合适。"],
    ],
  },
  "watch-ciliary-muscle-strain": {
    version: "9268e2761552a706",
    actions: [
      ["consider-near-viewing", "用看远的镜片长时间看近处，可能增加眼睛负担。"],
      ["suspect-lens-after-strain", "眼疲劳、肩僵、头痛和头晕同时出现且查不到其他原因时，留意镜片是否合适。"],
    ],
  },
  "confirm-needed-viewing-distance": {
    version: "006265affe446828",
    actions: [
      ["include-necessary-distance", "配镜时告诉验光人员，平时看手机和电脑的距离。"],
      ["plan-for-digital-use", "除了看远，还要试试在这些距离看得是否轻松。"],
    ],
  },
  "measure-eye-burden-by-use": {
    version: "1c904ca7f4093446",
    actions: [
      ["confirm-burden-device", "查官网或打电话，确认眼科或眼镜店是否有调节功能解析装置。"],
      ["choose-knowledgeable-clinic", "找不到设备时，可先查擅长斜视和弱视的眼科。"],
      ["describe-purpose", "说明眼镜主要用于近距离工作、驾驶还是看远。"],
      ["confirm-distance-after-fitting", "戴上测试镜片，按常用距离试看，别只测远处。"],
    ],
  },
  "clean-lenses-with-water": {
    version: "bf0ceaa3c52484b1",
    actions: [
      ["rinse-both-sides", "用流水冲净镜片正反两面。"],
      ["absorb-droplets", "用纸巾吸干水珠。"],
      ["remove-oil", "用擦镜布擦掉油污。"],
      ["wash-cloth-monthly", "建议每月手洗一次擦镜布。"],
    ],
  },
  "seek-eye-care-for-strain": {
    version: "9885153e5e158112",
    actions: [
      ["seek-care", "眼睛疲劳先看眼科，别急着换镜片。"],
      ["find-measurement-site", "需要测睫状肌负担时，先确认哪里有调节功能解析装置。"],
      ["describe-viewing-distance", "告诉医生每天看手机、电脑和远处的时间与距离。"],
      ["explain-use-and-distance", "配镜时按用途确认视距，别只测远处。"],
    ],
  },
  "post-meal-leg-movement": {
    version: "187152cb83607a6c",
    actions: [
      ["start-timing"],
      ["choose-movement", "上下约 2 层楼梯，或在走廊快走。"],
      ["use-alternative", "不走楼梯时也可做深蹲或站立。"],
      ["go-upstairs", "上楼时若能屈膝 90 度，可一次跨两级，身体略前倾，重心放在大腿。"],
      ["go-downstairs", "下楼时尽量少屈膝，用大腿发力，轻轻落脚。"],
      ["move-duration"],
      ["repeat-movement", "饭后 2 小时内，每 30 分钟做一次。"],
    ],
  },
  "eat-cherries": {
    version: "7e842597ce46ef7e",
    actions: [
      ["choose-cherries", "可选樱桃，尤其是 Montmorency 品种。"],
    ],
  },
  "limit-these-intakes": {
    version: "fe42c0a7b312f7d6",
    actions: [
      ["reduce-red-meat"],
      ["keep-plant-purines"],
      ["reduce-shellfish"],
      ["eat-fish-regularly", "建议每周吃鱼 1～2 次。"],
      ["choose-oily-fish", "从血管健康角度看，可吃鲭鱼、沙丁鱼等高脂鱼和鱼皮。"],
      ["avoid-beer-and-spirits"],
      ["keep-to-one-glass"],
      ["sip-first-glass-slowly"],
      ["avoid-sugary-drinks"],
      ["avoid-fructose-rich-foods", "尤其要避免高果糖果汁和甜水果，如橙汁、橙子和甜苹果。"],
      ["choose-fresh-fruit"],
    ],
  },
  "three-control-methods": {
    version: "6a179a9ed7028b49",
    actions: [
      ["gradual-weight-loss", "体重略高时以减重 3% 为目标，避免急剧减重导致尿酸升高。"],
      ["reduce-daily-calories"],
      ["use-calorie-reduction-table", "可对照手册的「100 千卡削减表」选食物。"],
      ["follow-alcohol-line"],
      ["drink-daily-milk", "尿酸排泄不畅的人每天喝一杯牛奶。"],
    ],
  },
  "refrigerate-for-one-point": {
    version: "8a9acbffe1a01a79",
    actions: [
      ["select-eligible-foods", "选煮熟的整粒生燕麦配白米、白米饭、蒸土豆或烤红薯。"],
      ["cool-before-fridge", "先放凉，不要趁热放进冰箱。"],
      ["refrigerate-overnight", "在约 4℃ 的冰箱里冷藏一晚。"],
      ["finish-within-two-days", "冷藏后尽量在约两天内吃完。"],
    ],
  },
  "gentle-shampoo-steps": {
    version: "4c696a3ab8316530",
    actions: [
      ["comb-before-shampoo", "先梳开打结的头发。"],
      ["warm-water-pre-rinse", "用温水充分冲洗约 1～1.5 分钟。"],
      ["wash-gently-with-foam", "用泡沫轻洗，不要来回搓。"],
    ],
  },
  "straighten-curly-hair": {
    version: "1441059e75778f8f",
    actions: [
      ["lightly-wet-hair"],
      ["pull-hair-straight", "梳齿向下贴住头发，向内转 180 度，边挑起拉直边吹干。"],
      ["set-with-cool-air"],
    ],
  },
  "one-month-consistency": {
    version: "003ab93c874a2cfc",
    actions: [
      ["persist-support", "扶稳椅子或墙，避免跌倒。"],
      ["persist-no-force", "量力而行，别勉强。"],
      ["persist-mark", "每做完一个动作画一个圈。"],
      ["persist-stop-ok", "先坚持 1 个月，之后可以停。"],
    ],
  },
  "iron-overload-liver-safety": {
    version: "8f8b76696a77024a",
    actions: [
      ["distinguish-food-and-supplements"],
      ["watch-supplement-overdose", "大量服用补铁补充剂可能导致铁过剩。"],
      ["consult-with-liver-disease"],
    ],
  },
  "stored-iron-role": {
    version: "91a16de3b91cf17b",
    actions: [
      ["watch-deficiency-symptoms", "留意肌肉疲乏无力、烦躁失眠和皮肤干燥粗糙等不适。"],
    ],
  },
  "three-t-fixed-regimen": {
    version: "6860ea0314ad6a7b",
    actions: [
      ["fixed-daily-regimen", "取足量保湿剂，每个部位涂 30 次，每天 2 次。"],
    ],
  },
  "three-t-amount-and-technique": {
    version: "fd3ed551c8c89062",
    actions: [
      ["moisturizer-within-reach", "把保湿剂放在洗手台或床边。"],
      ["twice-daily-timing", "早晚换衣或洗浴后顺手涂。"],
      ["area-specific-amount", "胸腹和背部（含臀部）各 7 FTU，单臂 3 FTU，单手 1 FTU，单腿 6 FTU，单足 2 FTU。"],
      ["finger-tip-amount", "沿食指第一指节挤一条为 1 FTU，涂到能粘住纸巾。"],
      ["gentle-thirty-strokes", "慢慢轻涂 30 次，不要用力搓。"],
    ],
  },
  "thirty-strokes-even-coverage": {
    version: "454a19c67b598443",
    actions: [
      ["complete-thirty-strokes", "取足量保湿剂，反复涂开 30 次，别用力压。"],
    ],
  },
  "knee-pain-three-ways": {
    version: "7ff57709c0b926fb",
    actions: [
      ["reduce-weight"],
      ["strength-lift-leg", "抬起单脚保持 10 秒，放下休息 3 秒，注意让负荷落在大腿前侧。"],
      ["strength-rest"],
      ["strength-repeat"],
      ["add-wedge-insole"],
      ["make-insured-insole"],
    ],
  },
  "vertical-slow-lip-balm-regimen": {
    version: "a644b86ecce74eb3",
    actions: [
      ["prepare-balm", "拿出常用的润唇膏。"],
      ["apply-vertically-slowly", "顺着唇纹竖着慢慢涂。"],
      ["apply-after-meals-and-skincare", "饭后洗净嘴唇和护肤时各涂一次，每天共 4 次以上。"],
    ],
  },
  "brisk-walking-technique": {
    version: "0c1702e7d5339a7a",
    actions: [
      ["upright-posture", "挺直背，目视前方。"],
      ["elbow-swing", "屈肘成直角，向后摆臂。"],
      ["heel-strike-and-long-stride", "迈大步，脚跟先着地。"],
      ["effort-speed", "走到呼吸加快、感觉有点吃力。"],
      ["weekly-time", "每组至少 1 分钟，每周目标累计 60 分钟。"],
      ["calf-check", "走完后检查小腿是否有绷紧感。"],
    ],
  },
  "brisk-walking-visual-tracker": {
    version: "55148e1cb9b3c6b1",
    actions: [
      ["record-week", "先填周次，例如第 1 周写 Week 1。"],
      ["color-grid", "每天换一种颜色。"],
      ["half-grid", "快走 1 分钟涂半格，2 分钟涂满一格。"],
      ["finish-week", "涂满最后一格就完成了本周目标。"],
    ],
  },
  "trim-nails-right": {
    version: "f5ababa4c854b509",
    actions: [
      ["not-too-short"],
      ["trim-to-fingertip-level"],
      ["trim-gradually"],
      ["file-nail-edges", "用锋利的指甲剪，剪完用锉刀磨平切口。"],
      ["trim-toenails-horizontal", "脚趾甲先水平修剪，将边角稍微打磨圆滑"],
      ["leave-longer-if-rough", "指尖持续粗糙时，检查指甲是否剪得太短。"],
    ],
  },
  "plaque-removal-three-ways": {
    version: "7e64e938ffc74df7",
    actions: [
      ["floss-first"],
      ["add-interdental-brush", "牙缝明显变宽时，局部加用牙间刷。"],
      ["angle-and-move", "斜着插入牙间刷，前后移动。"],
      ["pencil-grip", "像握铅笔一样轻握牙刷。"],
      ["guide-brush-in", "刷头对准牙缝和牙周袋，小幅颤动。"],
      ["target-plaque-sites", "重点清洁容易积菌斑的位置。"],
      ["professional-eye-check", "定期请专业人员检查。"],
      ["check-frequency"],
    ],
  },
  "check-gums-without-pain": {
    version: "2971f278d2b61cb1",
    actions: [
      ["ask-clinic-to-check", "即使不痛不肿，也可以告诉牙医「担心牙龈健康，请帮我检查」。"],
      ["measure-pocket-depth", "请牙医用专用器具测量牙周袋深度。"],
    ],
  },
  "singing-tongue-training": {
    version: "434e01aa30f362e7",
    actions: [
      ["sing-with-tongue-movement", "唱歌时尽量充分活动舌头。"],
    ],
  },
  "potassium-card-overview": {
    version: "724f5023f9702700",
    actions: [
      ["potassium-card-check-header"],
      ["potassium-card-group-counts", "按每张卡标注的食材和分量取用。"],
      ["potassium-card-calculate-target"],
    ],
  },
  "pair-animal-plant-protein": {
    version: "ba6f10cc01572756",
    actions: [
      ["include-three-colors", "每餐配齐黄卡主食、红卡动物性蛋白和绿卡植物性蛋白。"],
      ["serve-both-together", "例如同一餐里搭配肉和大豆。"],
    ],
  },
  "shoulder-arm-elevation-ratio": {
    version: "93c0fee16c01ad95",
    actions: [
      ["raise-arm-and-observe", "手臂上举 180 度时，留意肩胛骨转动 60 度、上臂骨转动 120 度的配合。"],
    ],
  },
  "shoulder-routine-order": {
    version: "9de203a665f31eb9",
    actions: [
      ["stretch-first", "先做盘腿拉伸。"],
      ["complete-scapular-training", "再练肩胛骨，每套 3 分钟，每天 1～3 次。"],
      ["complete-cuff-training", "接着练肩袖，每天 3 次。"],
    ],
  },
  "shoulder-self-checks": {
    version: "2896d137b711061f",
    actions: [
      ["check-scapular-engagement", "掌心贴紧锁骨，抬肘到舒服的高度，观察肩颈是否跟着耸起。"],
      ["compare-shoulder-height", "双手抬到肩高，检查左右肩是否等高。"],
    ],
  },
  "scapular-muscle-training": {
    version: "09ff2758dca16be0",
    actions: [
      ["stretch-latissimus-and-levator", "一手绕到对侧肩后摸到肩胛骨，另一手向下按。", "换手抓住对侧手肘，头斜向前、身体侧倾，保持 20 秒。"],
      ["train-serratus-anterior", "放松肩膀，两肘在身前并拢上抬，注意腋下。"],
      ["train-lower-trapezius", "双手在脑后交扣，手肘后展，挺胸。", "吸气时肩胛骨向脊柱靠拢，呼气时放松。"],
    ],
  },
  "shoulder-safety-and-care": {
    version: "befdf060929c0880",
    actions: [
      ["screen-before-routine"],
      ["seek-care-for-persistent-pain", "编者提醒，肩痛持续不缓解或伴手臂麻木无力时请就医，别靠按穴位或自行训练拖延。"],
    ],
  },
  "sweat-heat-adaptation-plan": {
    version: "2aec09ded94f1c32",
    actions: [
      ["warm-environment", "在略热的环境里做有点吃力的运动，每天约 30 分钟。"],
      ["warm-bath", "把手腕和脚踝浸在约 42℃ 的热水中 30 分钟。"],
      ["mix-and-persist", "两种方式搭配，坚持 2 周。"],
    ],
  },
  "sweat-self-check": {
    version: "6a093111c93416cb",
    actions: [
      ["check-sweat-changes", "逐项核对是否久待空调房、久坐、很少运动。", "再看是否在意汗味、出汗后皮肤黏、遇热心率升高或身体暖但皮肤凉。"],
      ["interpret-check-results"],
    ],
  },
  "hand-foot-warm-bath": {
    version: "51eee3790aa2581b",
    actions: [
      ["prepare-warm-water"],
      ["immerse-wrists-and-ankles"],
      ["soak-for-thirty-minutes"],
      ["mix-with-exercise", "搭配运动，坚持 2 周。"],
    ],
  },
  "choose-voice-method": {
    version: "11596912e3c3e0b3",
    actions: [
      ["select-humming", "练响嗓音用哼鸣，每天 4 分钟。", "吸管发声针对声音嘶哑，别混淆两种练习。"],
    ],
  },
  "humming-dose-schedule": {
    version: "1e3d58ebd700515d",
    actions: [
      ["use-fragment-time", "可在工作间隙或吹头发时练习。"],
      ["follow-reference-dose", "每次哼 5 秒，每组 10 次，每天 2～4 组，先坚持 2 周。"],
    ],
  },
  "throat-decline-check": {
    version: "0cb5f2d89d4c6085",
    actions: [
      ["choose-easy-pitch", "选一个不费劲的音高。"],
      ["measure-vocal-duration", "深吸气，发「啊——」并计时。"],
      ["compare-reference"],
    ],
  },
  "voice-practice-limits": {
    version: "6958611884bc1709",
    actions: [
      ["follow-reference-volume", "哼鸣每次 5 秒，每组 10 次，每天 2～4 组，先坚持 2 周。"],
      ["reduce-if-overdone", "两种练习都要轻声、短时、按量做。", "若练后喉咙累或声音更哑，退回手册规定的量。"],
    ],
  },
  "calculate-bmi-and-compare-body-type": {
    version: "a98174c263c19217",
    actions: [
      ["calculate-bmi", "用体重（kg）除以身高（m），再除以身高（m）。"],
      ["check-calculation-example"],
      ["compare-adult-standard"],
    ],
  },
  "zinc-supplement-workflow": {
    version: "7d59716a0c5a409d",
    actions: [
      ["assess-signals"],
      ["choose-foods", "对照锌卡选食材，金卡至少 1mg，银卡 0.6mg 至不足 1mg，铜卡最低可到 0.2mg。"],
      ["add-zun-sauce"],
    ],
  },
  "zinc-deficiency-signals": {
    version: "9ce98f416081edba",
    actions: [
      ["notice-signals", "核对有无脱发、皮肤疾患、口腔炎、味觉障碍、易疲劳或感冒迟迟不好。"],
      ["compare-thresholds"],
    ],
  },
  "zinc-loss-scenarios": {
    version: "d36c5fc125e30e21",
    actions: [
      ["identify-alcohol", "饮酒可能影响锌的利用，具体关联尚未查清，个体差异很大。"],
      ["identify-pregnancy", "妊娠与哺乳——锌要经由脐带从母体输送给胎儿，哺乳期则要通过母乳送达，因此准妈妈容易偏缺。", "妊产期的推荐摄入量比同龄人要多 2～3mg。"],
      ["identify-medicines"],
    ],
  },
  "zinc-card-meal-selection": {
    version: "c5d969ab7f400232",
    actions: [
      ["replace-staples"],
      ["read-card", "按卡片上的一餐分量比较锌含量。"],
      ["choose-gold", "金卡每份至少 1mg，如生蚝、猪肝和牛绞肉。"],
      ["choose-silver", "银卡每份 0.6mg 至不足 1mg，如白米、纳豆、全蛋和北豆腐。"],
      ["choose-lower", "暗金卡约 0.5mg，铜卡约 0.2～0.4mg。"],
    ],
  },
  "zinc-population-shortfall": {
    version: "e58af3aea742ba9c",
    actions: [
      ["check-intake-population"],
      ["read-intake-table", "按年龄查男性和女性的摄入中位值（mg）。", "20 多岁为 9.0 和 7.1，30 多岁为 8.7 和 6.9。", "40 多岁为 9.5 和 7.4，50 多岁为 8.7 和 7.1。", "60 多岁为 8.6 和 7.6，70 多岁为 9.0 和 7.4。"],
    ],
  },
  "slow-first-drink": {
    version: "4525463388c96343",
    actions: [
      ["drink-first-cup-slowly"],
      ["drink-later-cups-normally"],
    ],
  },
  "choose-widely-circulated-apple": {
    version: "cfb7829d497f04ec",
    actions: [
      ["choose-common-variety", "挑流通量大的苹果品种。"],
    ],
  },
  "avocado-versatile-seasoning": {
    version: "d6fe37e82a55a289",
    actions: [
      ["mix-into-meat"],
      ["use-as-garnish", "也可在味噌汤、关东煮、乌冬面或炒青菜里加一小块。"],
    ],
  },
  "magic-salt-liquid-use": {
    version: "0adebff1e1ba3d9c",
    actions: [
      ["add-liquid-to-cooking-water", "每 500mL 做菜用水配 1 小勺减盐液。"],
      ["add-after-seasoning", "加完其他调味料再放减盐液。"],
      ["simmer-after-adding", "再煮 3～5 分钟，让酒精挥发。"],
    ],
  },
  "prevent-sweetness-loss": {
    version: "9b516df2b1e4ba7c",
    actions: [
      ["sweet-cool", "玉米摘下后立即泡冰水，之后保持接近 0℃。"],
    ],
  },
  "four-ingredient-activation-switches": {
    version: "afea4136eec93710",
    actions: [
      ["roast-king-oyster-whole"],
      ["grate-potato-first"],
      ["start-vinegar-drops"],
      ["soak-sliced-garlic", "蒜切片放入沸水，做汤用 500mL 水和 3g 蒜，煮 5 分钟以上。", "炒菜用 100mL 水、9g 蒜和 2 撮盐，煮 5 分钟。"],
    ],
  },
  "vinegar-drops-by-dish": {
    version: "2906653f203a186a",
    actions: [
      ["start-with-three-drops"],
      ["stir-well", "加醋后充分拌匀。"],
      ["store-properly"],
    ],
  },
  "kimchi-umami-pairing": {
    version: "c078256bd021439a",
    actions: [
      ["provide-glutamate"],
      ["add-inosinate", "要让它爆炸，只需要再加一样东西——而富含这种物质、日本人餐桌上最常见的就是鲣鱼片。", "那种物质叫肌苷酸。"],
      ["balance-umami"],
    ],
  },
  "kimchi-container-acidity-check": {
    version: "93ce00d603fca5a6",
    actions: [
      ["inspect-hard-container"],
      ["inspect-soft-container"],
    ],
  },
  "use-miso-for-umami-and-aroma": {
    version: "2452e5f858130a6f",
    actions: [
      ["adjust-by-salt-level", "以盐分 12% 的米味噌为准，换品种时按盐分折算用量。"],
      ["choose-miso-route", "选好搭配的食材，也可先煎味噌来增香。"],
    ],
  },
  "temper-acidity-and-odor-with-miso": {
    version: "a48df9df6d729d05",
    actions: [
      ["soften-acidity", "醋味太冲时，拌入味噌调成醋味噌。"],
      ["mask-ingredient-odor"],
    ],
  },
  "oil-cooking-and-omega-3-effects": {
    version: "161ea6bdebef447b",
    actions: [
      ["c4-marinate-tuna", "紫苏油和橄榄油按 6:1 混匀，浸入金枪鱼，冷藏 1 小时。"],
    ],
  },
  "oil-for-flavor": {
    version: "0fb4ddc27459b747",
    actions: [
      ["c6-balance-taste", "加一点油，缓和苦辣味，突出甜味、鲜味和咸味。"],
    ],
  },
  "use-tomato-paste": {
    version: "1050f21f2fc705b1",
    actions: [
      ["add-paste-to-dish", "汤或炖菜的番茄味不够时，加番茄膏。"],
      ["simmer-paste-briefly"],
    ],
  },
  "choose-tomato-by-stem-star": {
    version: "52e64ddbe1c7132a",
    actions: [
      ["inspect-stem", "看番茄蒂部的白色星形纹路。"],
      ["compare-stem-mark", "挑星形纹路明显的。"],
    ],
  },
  "eat-tomato-jelly-with-flesh": {
    version: "e3d10de9e2c9d6c7",
    actions: [
      ["eat-tomato-jelly", "凝胶状的果冻部分比果肉还多，足足是果肉的 3 倍。", "所以吃的时候连果冻一起吃，鲜味才不会浪费。"],
    ],
  },
  "keep-cat-fully-indoors": {
    version: "90614fb966105d92",
    actions: [
      ["check-home", "所以养猫前要确认：家里是不是真能提供完全室内饲养的环境，尽量别让猫出去。"],
      ["keep-indoors"],
      ["find-new-home"],
    ],
  },
  "coagulant-portable-toilet": {
    version: "1249c662aa372585",
    actions: [
      ["bag-both", "抬起座圈，给便器套上防污水袋。", "放下座圈，再套上接便袋。"],
      ["add-coagulant", "倒入整包凝固剂再排泄，大便也要用。"],
      ["seal-bag", "扎紧接便袋，装进除臭袋再扎好。"],
      ["store-without-deodorizer", "没有除臭袋就放进带盖的箱子里。"],
    ],
  },
  "disaster-message-record": {
    version: "7c359806116c3800",
    actions: [
      ["agree-family-message-plan", "先和家人约好用谁的号码留言。"],
      ["dial-service"],
      ["choose-record-mode", "按 1 录音，如需密码保护则按 3。"],
      ["choose-area-code", "在受灾地区输入自家号码，联系其他受灾地区的人则从区号开始输入。"],
      ["choose-push-or-dial", "按键式电话再按 1，拨号式或不确定时等待提示。"],
      ["leave-message", "按提示录音，记得报姓名。"],
      ["try-service-regularly", "每月 1 日和 15 日可试用，也可用网页版 web171。"],
    ],
  },
  "disaster-message-listen": {
    version: "3f90cba3b2c87119",
    actions: [
      ["dial-service-listen"],
      ["press-listen", "按 2 收听。"],
      ["enter-original-number", "输入对方录音时使用的号码。"],
      ["play-messages", "按提示逐条选择并播放留言。"],
    ],
  },
  "ac-professional-internal-cleaning": {
    version: "6438347b2acb6e68",
    actions: [
      ["delegate-internal-cleaning", "请专业人员清洗空调内部，别自行拆洗。"],
    ],
  },
  "ac-start-with-ventilation": {
    version: "c25d4d666145b0d1",
    actions: [
      ["ventilate-before-use", "开空调的头几分钟先通风换气。"],
    ],
  },
  "bathroom-ceiling-mold-cleaning": {
    version: "3550e19c84bee3f6",
    actions: [
      ["prepare-chlorine-mold-remover"],
      ["apply-remover-to-mop"],
      ["wipe-ceiling-corners", "擦遍天花板，别漏掉角落。"],
      ["wipe-and-dry", "用清水再擦一遍，最后擦干。"],
    ],
  },
  "washer-drum-mold-cleaning": {
    version: "f05bf8b6fc707ab1",
    actions: [
      ["check-remaining-odor", "衣服反复洗仍有异味时，检查洗衣槽是否发霉。"],
      ["check-washer-manual", "先查洗衣机说明书，确认能否用含氯洗涤剂。"],
      ["clean-washer-drum", "若能用，每 3～4 周用洗衣槽专用含氯洗涤剂清洁一次。"],
    ],
  },
  "mold-safety-triage": {
    version: "9198350802ff1451",
    actions: [
      ["assess-mold"],
      ["professional-mold-handling"],
      ["ventilate-before-cleaning", "自行处理前先开窗，让空气对流。"],
      ["wear-respiratory-protection"],
    ],
  },
  "mold-furniture-gap": {
    version: "ac1521862629152c",
    actions: [
      ["furniture-leave-gap"],
      ["furniture-watch-humidity"],
      ["furniture-watch-condensation", "雨季和低温天留意家具背面是否凝露。"],
      ["furniture-use-wall-gap"],
    ],
  },
  "headache-acupoint-shortlist": {
    version: "b03633af744c490f",
    actions: [
      ["identify-headache-points", "对照图表找百会、太阳、上星、风池、攒竹、完骨和神门。"],
    ],
  },
  "use-cool-pillow": {
    version: "09fd33a0374ba935",
    actions: [
      ["choose-cooling-material", "用冰枕、水枕，或把湿毛巾冻硬后给头部降温。"],
      ["choose-breathable-material", "也可选荞麦壳、纤维等透气枕芯。"],
    ],
  },
  "stabilize-head-and-neck": {
    version: "df51675d24e8cea0",
    actions: [
      ["prioritize-head-and-neck-support"],
      ["choose-suitable-pillow-height", "按自己的体型选合适的枕高，减少神经负担。"],
    ],
  },
  "look-beyond-pillow": {
    version: "3d2e88c60d9e2c0a",
    actions: [
      ["check-other-sleep-factors", "排查生活习惯、体温、声音、光线、压力、鼻塞、床垫、运动和气味等因素。"],
      ["avoid-pillow-only-solution"],
    ],
  },
  "buy-flight-tickets-with-points": {
    version: "33564828ed8af03c",
    actions: [
      ["register-points-account"],
      ["check-points-campaign"],
      ["convert-points-to-miles"],
      ["redeem-airline-ticket", "奖励票放出后尽早用里程兑换，留意活动有效期。"],
    ],
  },
  "choose-airport-transfer-service": {
    version: "eed069d993053568",
    actions: [
      ["compare-transfer-cost", "高峰或夜间重点比较接送机和打车的价格，白天两者通常相近。"],
      ["confirm-driver-contact"],
      ["check-driver-details"],
    ],
  },
  "buy-train-tickets-with-official-waitlist": {
    version: "2d5e262d1cf49fbe",
    actions: [
      ["submit-official-waitlist", "开售就显示候补时，立即提交并付款，候补按付款时间排位。"],
      ["refresh-while-waiting", "截止前可以边候补边查票。"],
      ["search-nearby-stations", "用官方 App 的多站查询同时查相邻车站。"],
      ["choose-blue-berth-train", "只有列表里蓝色的车次支持选上下铺。"],
    ],
  },
  "feynman-explain-concept": {
    version: "7202ff3b17d49621",
    actions: [
      ["explain-layperson", "尽量找人听你讲一遍。"],
      ["rehearse-alternatively", "没人听时，可以写下来、录音、录视频或实际演练。"],
      ["find-breakpoints", "记下每个讲不下去的地方。"],
    ],
  },
  "feynman-research-gaps": {
    version: "d16427bf9c07aa25",
    actions: [
      ["research-materials", "针对卡住的地方查资料，重新学习。"],
      ["return-to-explanation", "再讲一遍，直到能顺畅讲清楚。"],
    ],
  },
  "feynman-simplify-analogy": {
    version: "45dfc85d9783a2da",
    actions: [
      ["simplify-content", "删掉多余信息，留下要点。"],
      ["build-analogy", "理清因果，找个类比，去掉专业术语。"],
      ["use-own-words", "用自己的话讲清楚。"],
    ],
  },
  "feynman-acceptance-check": {
    version: "9fb827ad7f94e933",
    actions: [
      ["try-explanation", "试着把所学内容讲一遍。"],
      ["use-fluency-signal", "检查哪里卡住了，讲得顺也可能只是说得熟。"],
    ],
  },
  "focus-basic-routine": {
    version: "aa5779ea63176567",
    actions: [
      ["list-plan-goals-tasks", "在白板或日程表上列出计划、目标和任务。"],
      ["set-task-completion-time", "给每项任务定好完成时间。"],
      ["rest-before-fatigue", "感到疲倦前就休息。"],
    ],
  },
  "pomodoro-focus-cycle": {
    version: "8c4f062bbd85efbe",
    actions: [
      ["set-specific-completion-time"],
      ["focus-then-rest", "每专注工作 25 分钟，休息 5 分钟。"],
    ],
  },
  "mindfulness-not-empty": {
    version: "67deeafe21089b2a",
    actions: [
      ["notice-thought"],
      ["return-attention", "察觉，把注意力放回当下。"],
    ],
  },
  "notice-and-return-now": {
    version: "622dd4feec407e58",
    actions: [
      ["goal-return-speed", "练习冥想练的不是「让杂念不出现」，而是「察觉之后能多快回到当下」。"],
      ["notice-return", "察觉，把注意力放回当下。"],
    ],
  },
  "when-to-see-a-doctor": {
    version: "1bb04e385513194e",
    actions: [
      ["check-medical-care"],
      ["seek-care-daily-impact"],
      ["stop-if-worse", "练后更焦虑或难受时先暂停，向专科医生说明情况再决定是否继续。"],
      ["urgent-help"],
    ],
  },
  "egg-milk-wheat-free-madeleine": {
    version: "85fcbb1bd7bfd073",
    actions: [
      ["preheat-oven"],
      ["warm-soy-milk"],
      ["mix-dry-ingredients"],
      ["whip-soy-milk", "用手持搅拌器把温豆奶打出细密气泡。"],
      ["emulsify-mixture", "加入米油、砂糖和蜂蜜，搅匀至乳化。"],
      ["add-dry-mixture", "逐次加入米粉和泡打粉，搅到没有结块。"],
      ["bake-madeleine"],
      ["adjust-heat"],
    ],
  },
  "zun-sauce": {
    version: "585fb7e4088b71f9",
    actions: [
      ["prepare-groups", "把材料分成先炒的 A 组和后加的调味液 B 组。"],
      ["saute-a", "锅里倒米油，放入 A 组，中火炒 2～3 分钟至出香。"],
      ["simmer-b", "加入 B 组煮沸，转小火保持冒小泡，再煮约 2 分钟。"],
      ["add-nuts"],
      ["store-sauce"],
    ],
  },
  "make-salted-apple": {
    version: "d0d7ad68bf620cc3",
    actions: [
      ["grate-apple-with-skin", "用擦丝器把苹果连皮擦成泥。"],
      ["season-and-heat", "放入锅中，加 1 小勺盐，中火加热。"],
      ["stir-while-heating", "适时用锅铲搅拌，别糊底。"],
      ["reduce-to-thick", "熬 4～5 分钟，至水分基本收干、果泥变浓稠。"],
      ["cool-and-refrigerate"],
    ],
  },
  "make-tender-chicken-breast": {
    version: "6853b6a9a0f9060a",
    actions: [
      ["de-skin-and-pierce", "鸡胸肉去皮，用叉子均匀扎孔。", "抹上盐苹果，装袋揉匀。"],
      ["marinate-chicken"],
      ["sear-chicken", "锅中倒橄榄油，中火把鸡胸肉两面煎至金黄。"],
      ["cover-and-finish", "盖盖转小火，不时翻面，前后共约 10 分钟。"],
      ["make-leftover-sauce"],
    ],
  },
  "asparagus-cooking-overview": {
    version: "95851a44e715a10a",
    actions: [
      ["trim-hard-stem"],
      ["blanch-by-diameter", "水焯法，直径 1～1.5cm 焯 20～30 秒，1.5～2cm 焯 30～40 秒。"],
      ["sear-whole", "油煎法，裹匀油盐冷锅下，大火约 3 分钟，不上色不翻动，出锅前翻面再热约 30 秒。"],
    ],
  },
  "asparagus-crisp-blanch": {
    version: "24b57c9def8d5088",
    actions: [
      ["remove-hard-stem", "去硬筋可掰断根部，或从根部削去约 5cm 的皮。"],
      ["snap-hard-stem", "用掰的方法时，握住中段和根部反向用力，让硬筋自然折断。"],
      ["blanch-in-boiling-water"],
      ["choose-time-by-diameter"],
    ],
  },
  "milk-boil-ripening": {
    version: "eec2112241636212",
    actions: [
      ["add-avocado-to-milk"],
      ["simmer-in-milk"],
      ["chill-flesh"],
    ],
  },
  "milk-boiled-avocado-salad": {
    version: "5da791fe67ee8425",
    actions: [
      ["boil-avocado", "牛奶煮沸后放牛油果，中火煮约 10 分钟，不时搅拌防溢。"],
      ["drain-and-plate"],
      ["chill-avocado"],
      ["season-salad"],
    ],
  },
  "avocado-dandan-noodles": {
    version: "3240df0105a9ff8c",
    actions: [
      ["slice-avocado"],
      ["soften-in-milk"],
      ["saute-seasonings"],
      ["cook-noodles", "把炒好的调料倒进牛油果牛奶，加鸡精、水和酱油。", "放入煮得偏硬的中华面和白芝麻，中火轻煮入味。"],
    ],
  },
  "avocado-hamburger-patty": {
    version: "f4b5f53d3df034d2",
    actions: [
      ["mash-avocado"],
      ["mix-meat"],
      ["form-patties", "加入牛油果、洋葱末和面包糠拌匀。", "分成两份，排气后压成小饼。"],
      ["sear-patties"],
      ["finish-patties"],
    ],
  },
  "avocado-meat-roll": {
    version: "c01e436cdcde7945",
    actions: [
      ["make-avocado-meat"],
      ["coat-eggs"],
      ["wrap-eggs", "在烘焙纸上摊匀肉馅，横放水煮蛋，包成椭圆形。", "上下翻面让两端合拢，再裹铝箔整形。"],
      ["bake-roll"],
      ["brown-roll"],
      ["let-roll-set"],
    ],
  },
  "avocado-brown-smoothie": {
    version: "81f805f45edf8763",
    actions: [
      ["blend-smoothie"],
      ["decorate-glass", "沿杯壁淋巧克力糖浆，再倒入果昔。"],
    ],
  },
  "roast-broccoli-florets": {
    version: "3c01ba537ff73fb3",
    actions: [
      ["cut-florets"],
      ["coat-florets"],
      ["arrange-cheese"],
      ["roast-florets"],
      ["grill-florets", "也可在鱼烤盘铺锡纸，奶酪切面朝下居中，四周摆西兰花，强火烤约 7 分钟。"],
    ],
  },
  "roast-broccoli-stem": {
    version: "dc790c384894373f",
    actions: [
      ["cut-stem"],
      ["season-stem"],
      ["roast-stem"],
      ["serve-stem"],
      ["grill-stem", "若改用鱼烤盘，铺上锡纸，排好梗片，强火烤约 7 分钟。"],
    ],
  },
  "blanch-broccoli-florets": {
    version: "6f9bd5e9fb8fe77c",
    actions: [
      ["trim-stem-end"],
      ["hot-soak"],
      ["cool-soak", "取出后立刻浸入冷水。"],
      ["bag-and-chill", "套袋防干，放进冰箱冷藏。"],
      ["chill-half-day"],
      ["salad-serve", "做沙拉时可快速焯一下。"],
    ],
  },
  "brine-with-2-5-percent-salt": {
    version: "f6f80d0612ee81d6",
    actions: [
      ["set-salt-ratio", "每 1L 水加 25g 盐，配成 2.5% 的盐水。"],
      ["brine-cabbage", "用盐水焯卷心菜。"],
    ],
  },
  "blanched-sweet-cabbage": {
    version: "6a908724ba826dc2",
    actions: [
      ["boil-salted-water", "锅里加水 1.5L 和盐 37.5g（约 2～2.5 大勺），盖盖大火煮沸至盐化开。"],
      ["add-whole-cabbage"],
      ["judge-heat"],
      ["blanch-two-minutes"],
      ["blanch-one-more-minute", "再焯 1 分钟，捞出剩下的叶片，泡冷水 30 秒后沥干。"],
    ],
  },
  "cabbage-rolls": {
    version: "6a13f534885abe87",
    actions: [
      ["roll-cabbage", "把焯好的甜卷心菜用喜欢的食材卷起来吃。", "手册给出的是照片示例和推荐配料清单，没有给固定卷法，可自由发挥："],
      ["choose-filling"],
    ],
  },
  "charred-cabbage-broth": {
    version: "cd745bcedc38ebca",
    actions: [
      ["cut-cabbage"],
      ["char-cabbage", "锅里倒油，中大火把卷心菜两面各煎约 4 分钟，出现焦痕后出锅。"],
      ["simmer-broth"],
      ["store-broth"],
    ],
  },
  "mackerel-clear-soup": {
    version: "18a9b4272700f390",
    actions: [
      ["dilute-clear-soup", "把汤加热，趁热加入罐头汁。", "加酱油拌匀，撒上佐料。"],
    ],
  },
  "mackerel-cabbage-rolls": {
    version: "b7090773b31bf9e2",
    actions: [
      ["soften-cabbage"],
      ["wrap-cabbage", "卷心菜叶铺开，中央放葫芦巴和葱，骑上鲭鱼罐头肉，把菜叶折起包住，最后用牙签固定。", "同样材料做 4 个。"],
      ["simmer-cabbage"],
    ],
  },
  "korean-grilled-chicken": {
    version: "78bd545879179f49",
    actions: [
      ["cut-korean-chicken"],
      ["knead-korean-chicken"],
      ["mix-korean-marinade", "番茄酱、中浓酱油各 1 大勺，砂糖、咖喱粉各 2 小勺，蒜蓉 1 小勺，加橄榄油和水 2 大勺拌匀。", "加入鸡肉拌匀，再揉匀。"],
      ["pan-cook-korean-chicken"],
      ["reduce-korean-sauce"],
      ["plate-korean-chicken"],
    ],
  },
  "chili-oil-dry-stir": {
    version: "2d416531df32001a",
    actions: [
      ["dry-stir-chili"],
      ["stop-when-color-darkens", "辣椒颜色变深就停，别炒过头。"],
      ["add-room-temperature-oil"],
      ["chill-overnight", "冷藏一晚。"],
    ],
  },
  "chili-oil-hot-oil": {
    version: "fc184c1196fd95fb",
    actions: [
      ["mix-chili-and-water"],
      ["heat-oil"],
      ["check-small-bubbles", "把筷子插进油里，检查是否冒出细小气泡。"],
      ["pour-hot-oil"],
      ["cool-and-chill", "晾到常温，再冷藏一晚。"],
    ],
  },
  "chili-oil-four-uses": {
    version: "60a6e6bf1f53b440",
    actions: [
      ["serve-with-shrimp", "熟虾上直接淋辣椒油。"],
      ["serve-with-chicken"],
      ["serve-with-sashimi"],
      ["serve-with-ice-cream", "也可淋在香草冰淇淋上。"],
    ],
  },
  "magic-salt-liquid-prep": {
    version: "77913cdbafff0f0a",
    actions: [
      ["steep-chili-in-liqueur"],
      ["chill-liquid-overnight", "冷藏一晚。"],
      ["filter-chili"],
    ],
  },
  "chocolate-seed-tempering": {
    version: "945ab2f9721f4b60",
    bind: {"home-melt": 0},
    actions: [
      ["home-cut-chocolate"],
      ["home-crack-seeds"],
      ["home-melt", "用微波炉 500W 加热巧克力 1 分钟，轻轻搅拌。", "再用 500W 加热 30 秒，搅至顺滑。", "加热不足时再加 10 秒。"],
      ["home-add-seeds"],
      ["home-stir"],
      ["home-mold-set"],
      ["home-chill"],
    ],
  },
  "chocolate-beef-stew": {
    version: "e7bf938122ab9896",
    intro: ["beef-prepare", "牛肉（炖煮用，一口大）400g、洋葱 1 个（150g）、胡萝卜（乱切）1 根（120g）、土豆（一口大）2 个、盐 少许 / 胡椒 少许、酒 50ml / 水 800ml、高可可巧克力（70%）12g。A 组：番茄膏 4 大勺、中浓酱汁 5 大勺、酱油 3 大勺。另备：橄榄油 1 又 1/2 大勺、高粉 2 小勺、水 2 小勺。"],
    actions: [
      ["beef-season-beef"],
      ["beef-saute-vegetables", "煎锅淋橄榄油，中火煎撒过盐和胡椒的牛肉，再加洋葱炒至上色，加胡萝卜。"],
      ["beef-braise"],
      ["beef-thicken"],
    ],
  },
  "chocolate-udon": {
    version: "3565d85a77127a90",
    intro: ["udon-prepare", "豚五花薄切肉（一口大）100g、小松菜（5cm 长）40g、葱（斜切）40g、乌冬 2 份、高汤 1L、高可可巧克力（70%）15g。A 组：酱油 4 又 1/2 大勺、味醂 2 大勺、砂糖 2 小勺、醋 1/2～1 小勺。"],
    actions: [
      ["udon-boil"],
      ["udon-finish", "煮过肉和蔬菜的高汤加入巧克力和 A 组拌匀，再下乌冬小火煮约 15 分钟。"],
    ],
  },
  "chocolate-ramen": {
    version: "5f96fad0ca366034",
    intro: ["ramen-prepare", "猪肉馅 80g、蒜末 1 小勺 / 姜末 1 小勺、芝麻油 1 又 1/2 大勺、中华面 2 份、水 1L、高可可巧克力（70%）15g、葱（小口）适量 / 一味唐辛子 适量 / 辣油 适量。A 组：酱油 3 又 1/2 大勺、鸡高汤（颗粒）1 又 1/2 大勺、砂糖 1 又 1/2 小勺。"],
    actions: [
      ["ramen-stir-fry"],
      ["ramen-broth"],
      ["ramen-assemble", "中华面另锅煮熟，捞出装碗，浇上煮好的汤底，撒上葱花和一味唐辛子。", "按喜好淋辣油。"],
    ],
  },
  "chocolate-cabbage-stir-fry": {
    version: "970468885792a0e5",
    intro: ["cabbage-prepare", "卷心菜（一口大）150g、豚五花肉（5cm 长）100g、洋葱（1cm 宽的楔形切）1/2 个（70g）、红椒（乱切）1/2 个（80g）、高可可巧克力（70%）10g、芝麻油 1 大勺、盐和胡椒各少许。A 组：酱油 1 又 1/2 大勺、味醂 1 又 1/2 大勺、砂糖 1/2 小勺、蒜蓉 1/2 瓣。"],
    actions: [
      ["cabbage-season-pork"],
      ["cabbage-sear-pork"],
      ["cabbage-stir-fry", "猪肉两面上色后，加洋葱、卷心菜和红椒大火翻炒。", "加入高可可巧克力和 A 组继续翻炒。"],
    ],
  },
  "champion-home-brew": {
    version: "7ba494b4cace7986",
    actions: [
      ["prepare-bean-water-ratio", "咖啡豆与热水按重量取 1 : 15，水温 90℃。"],
      ["split-water-for-four-pours", "按 2 : 4 : 2 : 2 分四次注水。"],
      ["bloom-after-first-pour", "第一次画圈注水，焖蒸 30 秒，喜欢苦味可延长。"],
      ["make-second-pour", "第二次画圈注水，水量最多。"],
      ["make-third-pour", "等约 10 秒，第三次画圈注水。"],
      ["make-fourth-pour", "再等约 5 秒，第四次对准正中注水。"],
    ],
  },
  "coffee-oil": {
    version: "d0334a93fb3f9ab4",
    actions: [
      ["choose-ground-coffee", "用研磨咖啡豆，别用速溶咖啡。"],
      ["choose-mild-oil", "选气味淡的油，如白芝麻油。"],
      ["mix-coffee-and-oil"],
      ["heat-in-microwave"],
      ["stir-and-rest"],
      ["filter-with-tea-filter", "用茶滤过滤，不用咖啡滤纸。"],
      ["chill-and-use"],
      ["serve-on-food", "可淋在海鲜、肉、面条或香草冰淇淋上。"],
    ],
  },
  "raw-coffee-cream": {
    version: "4f25ee6ffa717b07",
    actions: [
      ["choose-whole-beans", "用整颗咖啡豆，不用咖啡粉或速溶咖啡。"],
      ["steep-in-cream"],
      ["remove-beans", "取出咖啡豆，避免继续变苦。"],
      ["season-and-whip", "配咸菜肴加盐，配甜点加糖，再打发。"],
      ["serve-by-spoon", "铺在菜上，每天以 1 大勺为参考。"],
      ["use-within-two-days"],
    ],
  },
  "golden-water-base": {
    version: "5b81d1750861d05a",
    actions: [
      ["base-boil-salt", "锅中烧水，加入盐。", "说明书建议按水的 1% 加盐"],
      ["base-simmer"],
      ["base-observe"],
      ["base-use"],
    ],
  },
  "lightly-dry-radish": {
    version: "827ee1eefeabcff8",
    actions: [
      ["arrange-radish"],
      ["dry-in-sunlit-indoors", "室内可选阳光充足的位置。"],
      ["air-dry-radish"],
      ["oven-dry-radish"],
    ],
  },
  "fried-spicy-root-chips": {
    version: "8cb204e22fe0bbd5",
    actions: [
      ["prepare-spicy-skin"],
      ["cut-skin"],
      ["mix-batter", "把葛粉、低筋粉各 1 大勺和水 2 大勺粗略拌成面衣。"],
      ["fry-chips"],
      ["pan-roast-chips", "也可直接用热平底锅烤萝卜皮，再按喜好调味。"],
    ],
  },
  "fluffy-tamagoyaki-method": {
    version: "602c51c39af17d59",
    actions: [
      ["mix-batter"],
      ["heat-pan"],
      ["fold-egg", "出现气泡后用竹签戳破；半凝固时从远端往近端折回。", "关键是要把锅倾斜成蛋液不会流走的角度。"],
      ["oil-and-push"],
      ["add-egg"],
      ["repeat-folds"],
    ],
  },
  "fluffy-tamagoyaki-four-keys": {
    version: "d1651c603d473b55",
    actions: [
      ["mix-starch"],
      ["make-slurry"],
      ["fold-with-spatula", "真散了就改用锅铲，像翻锅那样干脆地对折一次。", "插入时斜着送进去反而更容易散，要尽量平着送入；把玉子烧锅尽量贴近自己，更容易干净地翻面。"],
      ["check-flow"],
      ["divide-egg-liquid"],
    ],
  },
  "creamy-scrambled-eggs": {
    version: "0178274ba4e31e56",
    actions: [
      ["blend-eggs", "给 3 个蛋加盐，用打蛋器把蛋白和蛋黄充分打匀。"],
      ["stir-low-heat", "小火加热黄油，趁没化开就倒入蛋液，用打蛋器持续搅拌 7～10 分钟。"],
      ["stop-at-custard"],
    ],
  },
  "anchovy-creamy-eggs": {
    version: "eacca0e6fb0d2535",
    actions: [
      ["add-anchovy-garlic"],
      ["heat-sauce"],
      ["serve-pairing", "可以配任意蔬菜一起吃。", "说明书推荐的搭配：西兰花、秋葵、甜椒、土豆、面包等。"],
    ],
  },
  "cornstarch-moisture-principle": {
    version: "e50d12ade5d79ab1",
    actions: [
      ["mix-starch", "每次倒蛋液前都从碗底向上翻搅，把玉米淀粉拌匀。"],
    ],
  },
  "separate-cap-and-stem-cuts": {
    version: "dfdce70df2ac3705",
    actions: [
      ["cuts-separate", "先分开菇盖和菇柄，按想要的口感选切法。"],
      ["cuts-cap-radiant"],
      ["cuts-cap-longitudinal"],
      ["cuts-stem-longitudinal"],
      ["cuts-stem-cross"],
    ],
  },
  "four-texture-eringii-risotto": {
    version: "67bba493d7189a5a",
    actions: [
      ["risotto-garlic-rice"],
      ["risotto-toast-rice"],
      ["risotto-add-stock"],
      ["risotto-top-up"],
      ["risotto-finish", "重复上一步至米熟软，全程约 20 分钟，关火前拌入 10g 黄油。"],
      ["risotto-plate"],
    ],
  },
  "fragrant-pasta": {
    version: "580e6217fa973a27",
    actions: [
      ["cook-pasta"],
      ["season-pasta"],
      ["grate-cold-ingredients", "把喜欢的冷冻食材擦成蓉，趁冷吃。"],
    ],
  },
  "overnight-dry-ingredients": {
    version: "bf5dbb3072b16882",
    actions: [
      ["choose-suitable-ingredients", "选鱿鱼、章鱼、虾等海鲜，或芋头、莲藕等根茎。"],
      ["cut-ingredients"],
      ["spread-ingredients"],
      ["chill-without-wrap"],
      ["chill-ingredients-overnight"],
    ],
  },
  "tempura-recipe": {
    version: "a39fe667813ec618",
    actions: [
      ["tempura-mix-batter"],
      ["tempura-coat-ingredients", "食材薄薄裹一层防粘面粉。"],
      ["tempura-fry", "蘸上面衣，放入 180℃ 的油中炸。"],
      ["tempura-fry-to-target", "蔬菜约炸 3 分钟，鱼贝类约炸 1 分～1 分 30 秒。"],
      ["tempura-check-color"],
    ],
  },
  "fried-chicken-recipe": {
    version: "012559976b21b7e9",
    actions: [
      ["fried-chicken-cut"],
      ["fried-chicken-marinate"],
      ["fried-chicken-first-fry", "鸡肉薄裹面粉，放入 160～170℃ 的油中炸约 4 分钟，捞出。"],
      ["fried-chicken-second-fry", "油温升到 180℃ 后，放回鸡肉再炸约 2 分钟。"],
    ],
  },
  "onion-rings-recipe": {
    version: "50c84b29122e59d3",
    actions: [
      ["onion-ring-mix-batter"],
      ["onion-ring-season-batter", "面衣里加鸡精和盐拌匀，也可换成香料。"],
      ["onion-ring-cut-and-coat"],
      ["onion-ring-fry"],
    ],
  },
  "crispy-potatoes": {
    version: "b1c25e25a30f8021",
    actions: [
      ["potato-cut"],
      ["potato-microwave"],
      ["potato-cool"],
      ["potato-freeze"],
      ["potato-first-fry"],
      ["potato-second-fry"],
      ["potato-final-fry", "捞出静置约 3 分钟，再回锅用大火炸约 1 分钟。"],
    ],
  },
  "garlic-slice-hot-water": {
    version: "d9fe221f4bee164f",
    actions: [
      ["slice-garlic", "问题出在别把蒜磨成蒜泥。", "切片后用 90℃ 以上的热水泡 10 分钟"],
      ["soak-garlic-slices"],
    ],
  },
  "garlic-water-by-use": {
    version: "13ae61c5e113c0b2",
    actions: [
      ["choose-garlic-water-strength", "把蒜切片，按用途选浓度。"],
      ["make-soup-style-garlic-water", "做汤用淡蒜水，500mL 沸水加 3g 蒜片，煮 5 分钟以上。"],
      ["make-stir-fry-style-garlic-water", "炒菜或做蛋用中浓度蒜水，100mL 沸水加 9g 蒜片和 2 撮盐，煮 5 分钟。"],
      ["cook-garlic-water-with-ingredients"],
    ],
  },
  "garlic-water-vegetable-stir-fry": {
    version: "c1008f0e975fa262",
    actions: [
      ["make-vegetable-garlic-water", "卷心菜 150g 切成一口大小，胡萝卜 30g 切短丝，五花肉 50g 切成 3～4cm 段。", "备好油 1 大勺、盐和黑胡椒各少许。", "耐热容器倒入 50mL 沸水，加半瓣切片的蒜和 1 撮盐，静置 5 分钟。"],
      ["fry-vegetable-pork"],
      ["add-vegetables-and-garlic-water"],
      ["season-vegetable-stir-fry", "用盐和黑胡椒调味。"],
    ],
  },
  "garlic-omelet": {
    version: "ae6cc7c24644d50a",
    actions: [
      ["make-omelet-garlic-water", "把 1 瓣蒜切片，加到 100mL 沸水里，放 2 撮盐煮 5 分钟。"],
      ["mix-omelet-ingredients", "备油 2 小勺，把鸡蛋 4 个、葛粉 2 小勺、少许盐和带蒜片的蒜水搅匀。"],
      ["cook-omelet"],
      ["serve-omelet-on-toast"],
    ],
  },
  "garlic-tenjin-rice": {
    version: "f9284b24a6f9a509",
    actions: [
      ["cook-tenjin-rice", "把约 300g 生米（2 杯）和 2 瓣整蒜放进电饭煲，按平时水量煮饭。", "备好小葱和少许盐。"],
      ["make-tenjin-sauce", "备好蒜片 2 瓣、酱油和砂糖各 2½ 小勺、醋 ½ 小勺、盐 1 小勺。", "葛粉和水各取 2 小勺调匀。", "烧开 400mL 水，下蒜片和调料，中火煮 3～4 分钟，用葛粉水勾芡。"],
      ["make-tenjin-egg-roll"],
      ["assemble-tenjin-rice"],
    ],
  },
  "garlic-water-stew": {
    version: "8f9bb6c8352e98c7",
    actions: [
      ["start-garlic-stew", "猪肩肉 200g 切成一口大小，胡萝卜 1 根纵切 3 份。", "洋葱 1 个纵切 4～6 份，中等土豆 2 个各切 4 份。", "备好浓汤宝和不足 1 小勺盐，把肉和蔬菜放入 1L 水中大火煮开。", "转小火，加 1 瓣切片的蒜。"],
      ["simmer-garlic-stew"],
      ["season-garlic-stew", "用浓汤宝（コンソメ）和盐调味。"],
    ],
  },
  "gyoza-steam-water-purpose": {
    version: "dacce46b54053bfc",
    actions: [
      ["steam-through", "减少锅里的水量，确保饺子彻底蒸透。"],
    ],
  },
  "gyoza-few-pleats": {
    version: "d717425cf2273fab",
    actions: [
      ["why-few-pleats"],
      ["place-filling"],
      ["pinch-top"],
      ["hold-side-ends"],
      ["pinch-corners"],
      ["fry-wrapped-dumplings", "包好后按手册里的煎法煎熟。"],
    ],
  },
  "mashed-potato-dough-knots": {
    version: "0c8262b9146cdb3d",
    actions: [
      ["grate-and-mix"],
      ["microwave-first"],
      ["stir-and-heat-again", "取出用刮刀随意拌匀，再加热 3 分钟，聚拢揉成团。"],
      ["shape-and-cool"],
      ["fry-the-knots"],
    ],
  },
  "kimchi-vegetable-marinade": {
    version: "4590de12e20aabba",
    actions: [
      ["choose-vegetables", "把腌料淋在喜欢的蔬菜上，如焯过的菠菜、西兰花或微波加热的红薯。"],
      ["marinate-vegetables"],
    ],
  },
  "kiwi-hamburger-patty": {
    version: "1a0d7a7c4cd16725",
    actions: [
      ["season-with-salt-and-nutmeg", "准备少许盐和肉豆蔻。"],
      ["mix-before-cooking", "临下锅再拌，别放太久。"],
      ["mix-and-shape", "边捏碎猕猴桃边搅拌材料，拌 1～2 分钟至稍微起黏，做成饼。"],
      ["pan-cook-first-side", "平底锅热油，放入肉饼，用中小火煎 3 分钟。"],
      ["use-wooden-spatula", "翻面容易散，用木铲轻轻翻动，让肉饼均匀受热。"],
      ["flip-and-cook-second-side"],
      ["serve-with-bread"],
    ],
  },
  "maple-seasoning-chawanmushi": {
    version: "929553c2697e42e8",
    actions: [
      ["mix-egg"],
      ["arrange-chawanmushi", "把鸡肉、香菇和金针菇放入耐热容器，逐格缓缓倒入蛋液。"],
      ["steam-chawanmushi"],
    ],
  },
  "maple-seasoning-oyakodon": {
    version: "3f42400281d18e8f",
    actions: [
      ["cook-oyakodon"],
      ["add-egg"],
      ["serve-oyakodon", "米饭盛碗，浇上煮好的鸡肉和蛋，撒上三之叶。"],
    ],
  },
  "steak-golden-juice": {
    version: "f35b6e71ec7860ad",
    actions: [
      ["steak-preheat"],
      ["steak-adjust-heat", "转小火下肉，每 2 分钟翻面，共烤 15 分钟，按厚度调整。", "若厚 1cm，每 1 分钟翻面，共烤 4 分钟。", "若厚 2cm，每半分钟翻面，共烤 8 分钟。"],
      ["steak-rest"],
      ["steak-sear", "加 1 大勺油，最后强火把两面各烤 30 秒～1 分钟，烤出你想要的香气。"],
      ["steak-dip"],
    ],
  },
  "minced-meat-stock": {
    version: "8bde2af6e03411d9",
    actions: [
      ["broth-soak"],
      ["broth-add"],
      ["broth-simmer"],
      ["broth-mix", "捞出绞肉，留下汤作高汤。", "趁热给肉末拌入 1 大勺蚝油，配饭吃。"],
    ],
  },
  "tomato-rice": {
    version: "cce481e260d85e48",
    actions: [
      ["tomato-rice-sear"],
      ["tomato-rice-cook", "电饭煲里放入 A，划十字放入番茄，再加入炒好的 B。"],
      ["tomato-rice-finish"],
    ],
  },
  "mapo-tofu": {
    version: "bb589519678197be",
    actions: [
      ["mapo-tofu-fry", "锅里倒油，大火炒香蒜末和姜。", "加入豆瓣酱和甜面酱略炒，再加肉末炒约 1 分钟。"],
      ["mapo-tofu-simmer", "加入绞肉高汤、A 和豆腐，加热约 3 分钟。"],
      ["mapo-tofu-thicken"],
      ["mapo-tofu-finish"],
    ],
  },
  "soy-meat-burger": {
    version: "4a3eb361ca245346",
    actions: [
      ["soy-burger-dry-soy"],
      ["soy-burger-mix"],
      ["soy-burger-chill"],
      ["soy-burger-portion"],
      ["soy-burger-sear"],
    ],
  },
  "miso-golden-triangle-sauces": {
    version: "6ffe6d4a2fd679a5",
    actions: [
      ["build-golden-triangle"],
      ["prep-tomato-milk-soup", "番茄切成 2cm 见方。", "锅里放水和牛乳点火，弱火一边搅拌，快沸腾前就关火，再把米味噌化开。"],
      ["finish-tomato-milk-soup", "加番茄，温热后按喜好撒欧芹。"],
      ["warm-sauces"],
    ],
  },
  "sauce-burst-miso-method-and-dishes": {
    version: "f2411a7e7762e51c",
    bind: {"cook-ramen": 1, "cook-gratin": 1},
    actions: [
      ["sear-miso", "基本手法：平底锅加 1 大勺油，把味噌薄薄摊开，两面都煎。", "煎的程度以味噌边缘微微焦香为准。"],
      ["control-heat"],
      ["split-miso"],
      ["cook-tonjiru", "做豚汁时，五花肉切 3cm 段，胡萝卜和白萝卜切半月片。", "牛蒡切细丝，葱斜切 1cm 段，蒟蒻撕成一口大小。", "平底锅热油，中小火摊薄半大勺米味噌，两面煎上色。", "加入猪肉翻炒，再加蔬菜略炒。", "加水盖盖，小火煮软蔬菜，关火后化开剩余一大勺半味噌。"],
      ["cook-ramen", "做味噌面时，中火用芝麻油炒香蒜和姜，加入五花肉、洋葱和豆芽。", "加 2 大勺味噌，小火炒 10 分钟。", "关火化开剩余 3 大勺味噌，淋芝麻油。", "另锅按包装说明煮熟中华面，沥干盛碗，浇上配料，可撒玉米和青葱。"],
      ["cook-gratin", "做通心粉时，中火融化黄油，摊薄味噌，煎至两面上色。", "加入培根、蘑菇和虾中火翻炒，虾变色后加面粉再炒 2 分钟。", "倒入牛奶煮沸，搅至浓稠，拌入煮好的通心粉。", "盛入耐热容器，撒奶酪，用烤面包机烤约 10 分钟。"],
    ],
  },
  "miso-curry-laksa": {
    version: "ae79c7072483e5b3",
    bind: {"cook-laksa": 0},
    actions: [
      ["sear-laksa-sauce", "平底锅倒 1 大勺油，摊薄 35g 味噌，中小火煎至两面上色。", "加入蒜和生姜炒香。"],
      ["thicken-laksa-sauce", "倒入牛奶、番茄汁和砂糖，中火搅煮 4 分钟至浓稠。"],
      ["finish-laksa-sauce"],
      ["cook-laksa", "锅里热芝麻油，放虾仁、油豆腐、咖喱粉和樱虾，中火炒 2 分钟。", "加入牛奶和味噌酱汁煮沸，用盐和砂糖调味，水溶生粉勾芡。", "另锅按包装说明煮熟中华面，沥干盛碗，浇上汤汁，撒香菜。"],
    ],
  },
  "miso-basque-cheesecake": {
    version: "903b44447f6b17c6",
    actions: [
      ["drain-yogurt"],
      ["adjust-yogurt"],
      ["sear-miso", "先做酱爆：平底锅热 小勺 1 油，放入味噌（小勺 2），弱火偏中两面煎上色，放凉备用。"],
      ["mix-batter", "碗里放入沥水酸奶、砂糖、鸡蛋，用打蛋器充分搅匀。", "加入淡奶油、柠檬汁、玉米淀粉和煎好的味噌，搅拌到顺滑。"],
      ["line-mold", "选圆模或耐热容器，烤盘纸比容器多留一圈再裁。", "揉皱烤盘纸，铺进模具，再倒入面糊。"],
      ["bake-and-chill"],
    ],
  },
  "okara-hydrate-before-cooking": {
    version: "c4e1e65215e6b950",
    actions: [
      ["soak-okara", "先把豆渣泡到充分吸水。"],
    ],
  },
  "okara-moisture-lock": {
    version: "69ec113b4b163bf6",
    actions: [
      ["absorb-water", "让豆渣充分吸水。"],
      ["mix-with-oil", "拌入油，让水和油乳化。"],
      ["mix-with-cornstarch", "也可改用玉米淀粉，先和豆渣拌匀。"],
    ],
  },
  "okara-vegetable-stew": {
    version: "09c64ec42d6084ff",
    actions: [
      ["mix-okara-starch"],
      ["cut-ingredients", "鸡肉切成小口块；香菇切薄片；胡萝卜切成火柴棒粗细；金针菇拆成小朵。", "油豆腐和蒟蒻切细一点的短册条，鱼饼切成 5mm 左右的圈。"],
      ["simmer-stock"],
      ["stir-fry-okara"],
      ["combine-and-absorb"],
    ],
  },
  "okara-crepe": {
    version: "2e0706985a3639df",
    actions: [
      ["melt-butter"],
      ["mix-batter"],
      ["heat-pan"],
      ["cook-crepe", "舀一勺的面糊，弱火煎 1～2 分钟，翻面再煎约 1 分钟。"],
      ["fill-and-roll"],
    ],
  },
  "make-sticky-potato-dough": {
    version: "cc432d2e26362fed",
    actions: [
      ["mix-and-heat"],
      ["turn-and-gather"],
      ["shape-and-cool", "套上保鲜膜，捏成长条，放到一旁晾至温热不烫手。", "晾至温热不烫手后尽早掰成小块，等久了会粘手。"],
    ],
  },
  "mash-potato-for-starch": {
    version: "33e886cf35e6081a",
    actions: [
      ["mash-potato", "先把土豆磨成泥，再用来焗烤、煮汤或做肉饼。"],
    ],
  },
  "make-tomato-gnocchi": {
    version: "949b138f8fd5e43c",
    actions: [
      ["prepare-gnocchi", "大蒜去皮拍碎；培根切 1cm 宽。", "磨泥土豆团晾至温热不烫手后尽早分成一口大小、揉成小圆子。"],
      ["pan-sear-gnocchi"],
      ["make-tomato-sauce"],
      ["season-and-finish"],
    ],
  },
  "filter-sauce-chicken": {
    version: "f27558e2952e2740",
    actions: [
      ["mix-filter-sauce"],
      ["season-chicken"],
      ["sear-chicken", "热锅放油，鸡腿皮朝下小火煎约 7～8 分钟，皮脆后翻面煎。"],
      ["coat-with-sauce"],
    ],
  },
  "super-filter-sauce-noodles": {
    version: "98452ec5db4fecc0",
    actions: [
      ["make-super-sauce", "孜然粉、红椒粉和肉豆蔻粉各 2 小勺，加水 2 大勺拌成糊。", "小火用油炒香蒜末。", "加滤镜酱、盐和砂糖，中小火翻炒约 1 分钟。"],
      ["cut-vegetables"],
      ["cook-noodles"],
      ["mix-noodles"],
    ],
  },
  "spice-wine-ginger-pork": {
    version: "308d0b2cd55ef82b",
    actions: [
      ["mix-spice-wine"],
      ["heat-spice-wine"],
      ["mix-marinade", "A：姜蓉 1 小勺、香料酒 2 小勺、水 4 大勺、酱油 1/2 小勺、砂糖 2g。", "先把 A 混合好。"],
      ["prepare-pork"],
      ["sear-pork"],
      ["simmer-pork"],
    ],
  },
  "make-okuda-tomato-sauce": {
    version: "b6bef8744ce71316",
    actions: [
      ["heat-garlic-deep-pot", "橄榄油中火加热，放入厚片蒜翻炒。", "炒的时候要使用尽量深的锅，防油飞溅。"],
      ["add-covered-tomato"],
      ["toss-tomato"],
      ["reduce-sauce"],
      ["season-sauce-alone"],
      ["boil-pasta"],
      ["mix-pasta"],
    ],
  },
  "make-tomato-butter-curry": {
    version: "bdba60287351eec5",
    actions: [
      ["dice-mix-chicken"],
      ["sear-chicken"],
      ["add-cream-mix"],
      ["finish-curry", "关火后拌入黄油。"],
    ],
  },
  "cut-tomato-on-star-lines": {
    version: "247eb9c386f41c77",
    actions: [
      ["locate-star-lines", "从番茄蒂部一侧下刀，沿两条星形纹路之间切开。"],
    ],
  },
  "use-oil-to-sear-high-moisture-tomato": {
    version: "753289ba90d16cad",
    actions: [
      ["avoid-water-heat", "不加水，用橄榄油把番茄一次煎透。"],
    ],
  },
  "heat-to-peak-before-cooking": {
    version: "e99d7ffd04d6817e",
    actions: [
      ["combine-methods", "先斜切蔬菜，提前调味。"],
      ["peak-temperature", "临下锅前再把温度调到最高。"],
    ],
  },
  "steam-whole-vegetables": {
    version: "c0a2756f9192ea1d",
    actions: [
      ["leave-whole", "整棵蔬菜放入平底锅，加少量水，盖上锅盖。"],
      ["trap-steam"],
      ["adjust-heat", "后续还要加热就大火蒸约 1 分钟，直接凉拌就大火蒸约 2 分钟。"],
      ["special-cases", "西兰花用水 1 大勺半，大火约 2 分钟。", "大白菜用水 2 大勺，大火约 2 分 30 秒。"],
    ],
  },
  "keep-bitterness-slow-heat": {
    version: "a3fd841dd9e56539",
    actions: [
      ["damage-tissue"],
      ["heat-slowly", "从低温慢慢加热，保留苦味。"],
    ],
  },
  "diagonal-cut-vegetables": {
    version: "8b8c4eacefef7dce",
    actions: [
      ["angle-cut", "萝卜、胡萝卜等不易入味的蔬菜可以斜切。"],
      ["enlarge-surface", "不斜切时也尽量切出较大的断面。"],
    ],
  },
  "season-before-cooking": {
    version: "cd4044ce327d5426",
    actions: [
      ["use-high-moisture-vegetables", "黄瓜、洋葱等水分多的蔬菜，可在做菜前先调味。"],
      ["season-in-bag", "切好后和调味料一起装进保存袋，摇匀入味。"],
    ],
  },
  "marinate-chicken-breast": {
    version: "eac7a495754719b9",
    actions: [
      ["prepare-ingredients", "准备鸡胸肉 1 盒（约 300g）、牛奶 3 大勺、盐 1.5～3g。"],
      ["mix-milk-and-salt"],
      ["add-chicken-and-air", "装入鸡肉，尽量让袋里充满空气，再封口。"],
      ["shake-one-minute", "只摇不揉，摇 1 分钟。"],
      ["cook-thoroughly", "原味可直接烤或炸至彻底熟透。"],
      ["shake-without-kneading", "若做调味版，先按原文选一组调料加进袋里摇匀。", "再加 1 大勺玉米淀粉摇匀，取出烤或炸至彻底熟透。"],
    ],
  },
  "lung-cancer-screening-context": {
    version: "14cb0677d99a1155",
    actions: [
      ["screening-scope", "这份筛查指引介绍适用人群、检查间隔和方法，不用于诊断或治疗。"],
    ],
  },
  "lung-cancer-burden-and-screening": {
    version: "29a271e43b482203",
    actions: [
      ["symptoms-and-metastasis", "初期几乎没有自觉症状，早期发现很难。", "容易转移到骨、脑、肝等器官。"],
      ["screening-purpose"],
    ],
  },
  "lung-cancer-smoking-and-adenocarcinoma": {
    version: "360d983e3d13f3bb",
    actions: [
      ["unrelated-share", "肺癌死亡病例中约每 5 人有 2 人与吸烟无关，女性约为 63%。"],
      ["adenocarcinoma-frequency", "肺腺癌约占全部肺癌的一半，近年患者数在增加。"],
      ["deep-and-metastasis"],
      ["other-causes"],
    ],
  },
  "lung-cancer-survival-statistics": {
    version: "d946b6699c66948e",
    actions: [
      ["stage-comparison"],
      ["early-detection"],
      ["statistics-scope", "这里是日本 2015 年确诊肺癌患者的 5 年净生存率，只计肺癌导致的死亡。"],
    ],
  },
  "national-cancer-screening-baseline": {
    version: "df4d14ab39f775d8",
    actions: [
      ["local-differences", "日本各市町村会按年龄、就诊史等确定筛查对象和间隔。"],
      ["not-personal-prescription", "以下是筛查基准，个人安排以当地通知为准。"],
      ["lung-screening-baseline"],
      ["stomach-screening-baseline"],
      ["colorectal-screening-baseline"],
      ["breast-screening-baseline"],
      ["cervical-screening-baseline"],
    ],
  },
  "lung-cancer-urgent-symptoms": {
    version: "b33baa440e5b1357",
    actions: [
      ["no-wait", "肺癌初期可能没有明显症状。"],
    ],
  },
  "lung-cancer-screening-access": {
    version: "12fd1a2366304673",
    actions: [
      ["ask-window", "咨询所在市町村的癌症筛查窗口，或查询官网。"],
      ["further-exam", "结果提示「需进一步精密检查」时，务必按通知复查。"],
    ],
  },
  "allergy-specialist-directory": {
    version: "0c8f44c2bf0d8adc",
    actions: [
      ["open-allergy-portal", "在医疗机构信息中选择「过敏专科医生」，点击搜索。"],
      ["search-japanese-allergy-society", "进入日本过敏学会网站，从名录检索。"],
      ["narrow-search", "可按市町村和专科筛选。"],
    ],
  },
  "three-minute-foot-self-check": {
    version: "08d76638662a78da",
    actions: [
      ["self-check-elevated-foot", "平躺下来把脚抬高约 1 分钟，看看脚的颜色会不会变差。", "抬高后缺血更明显，颜色改变就是警讯。"],
      ["self-check-walking-pain"],
      ["self-check-nonhealing-wound"],
    ],
  },
  "venous-reflux-and-edema": {
    version: "ece94adb88311d36",
    actions: [
      ["edema-venous-reflux", "下午脚肿、按压后迟迟不回弹，可能与静脉逆流有关。"],
      ["edema-valve-cause"],
    ],
  },
  "compression-stockings-use": {
    version: "ae5295703f7b15f9",
    actions: [
      ["stocking-grip-heel", "手伸进袜子，捏住脚跟处。"],
      ["stocking-turn-and-fold", "把袜子翻过来，对折成两半。"],
      ["stocking-start-at-toe", "确认上下方向，撑开袜口，从脚尖套入。"],
      ["stocking-roll-to-front", "把翻折的部分翻回正面。"],
    ],
  },
  "booklet-clinical-gaps": {
    version: "d81618e1b0362864",
    actions: [
      ["gap-abi-threshold", "手册未给出 ABI 诊断阈值、弹力袜压力、浮肿观察时长或复查间隔。"],
    ],
  },
  "glaucoma-silent-progression": {
    version: "593f6232bf9b855d",
    actions: [
      ["central-vision-misconception"],
      ["early-detection-difficulty"],
      ["prevalence-and-awareness", "日本估计约有 490 万患者，约 9 成尚未察觉。", "40 岁以上每 20 人约有 1 人，70 岁以上每 10 人至少有 1 人。"],
      ["blindness-risk"],
    ],
  },
  "glaucoma-visual-field-loss": {
    version: "21277d70e65640ea",
    actions: [
      ["retinal-nerve-fibers", "视网膜神经纤维负责把光线信息传给大脑。"],
      ["eye-pressure-concentration"],
      ["optic-nerve-damage", "持续受压会使筛状板变形，挤压神经纤维，阻断能量供应，导致神经坏死。"],
      ["delayed-symptoms"],
    ],
  },
  "glaucoma-blind-spot-experience": {
    version: "b34b7938bbf1f1a6",
    actions: [
      ["cover-right-eye"],
      ["fixate-on-ladybug"],
      ["move-image-near-far"],
      ["locate-blind-spot", "四瓣草消失的位置就是盲点。"],
      ["use-larger-image", "小图看不出效果时，可换卷末的大图再试。"],
    ],
  },
  "glaucoma-diagnosis-treatment": {
    version: "d1a2f8fcabab0596",
    actions: [
      ["comprehensive-diagnosis", "除眼压外，还可查视野，用 OCT 测量神经层厚度。"],
      ["fundus-examination", "眼底检查可帮助较早发现神经损伤。"],
      ["pressure-lowering-treatment"],
      ["combined-medication-surgery"],
      ["treatment-slows-progression"],
    ],
  },
  "early-medication": {
    version: "92ff5b78c3d364fd",
    actions: [
      ["act-before-severity", "预防发作和防止重症化，首选是在花粉飞散前、症状刚出现时就用药，而不是等症状变重。", "用药是否适合提前开始、具体怎么服用，请先咨询药剂师或医生。"],
    ],
  },
  "pollen-barrier-mask": {
    version: "1db661af2210bc4f",
    actions: [
      ["add-mask-filter", "准备无纺布口罩、纱布和棉。"],
      ["place-inner-gauze", "先在口罩里放 1 枚纱布，防止材料外露。"],
      ["wrap-cotton-filter", "叠好棉，用另一枚纱布包住。"],
      ["position-filter", "把棉包放在口罩内对准鼻孔的位置。"],
      ["adjust-cotton-thickness", "若觉得呼吸困难，可把棉的厚度减半。"],
      ["shake-pollen-before-entry", "进屋前抖掉身上的花粉，收衣服前也先抖掉花粉。"],
    ],
  },
  "when-to-seek-care": {
    version: "c0cc0465d1d38379",
    actions: [
      ["find-allergist", "可在日本过敏学会网站查找过敏专科医生。"],
    ],
  },
  "headache-self-check-signals": {
    version: "2bf77d430d5141ab",
    actions: [
      ["check-frequent-analgesic-use", "每月用市售镇痛药 10 天以上可能已出现 MOH，每周用药 2 天以上也要留意。"],
      ["consult-when-life-is-affected", "只要头痛已经妨碍到生活，就属于治疗对象。", "请先去医疗机构咨询一次。"],
      ["leave-type-diagnosis-to-specialist", "说不清头痛类型时，别自行判断，请专科医生诊断。"],
    ],
  },
  "migraine-care-seeking-statistics": {
    version: "c6f45c5e3cb5d7b5",
    actions: [
      ["understand-endurance-tendency", "日本偏头痛患者的就诊率约为 20%，在这项比较中最低。"],
    ],
  },
  "kidney-egfr-trend": {
    version: "daf25e96d18caa4e",
    actions: [
      ["read-egfr", "在体检单上找到 eGFR，比较历年数值。"],
      ["urine-protein", "同时查看尿蛋白结果。"],
      ["calculate-egfr"],
      ["read-trend"],
    ],
  },
  "kidney-egfr-early-table": {
    version: "99a2916c803943ee",
    actions: [
      ["read-table-axes"],
      ["table-age-limit"],
      ["interpolate-egfr"],
      ["example-egfr", "示例一，女性 40 岁、肌酐 0.61 mg"],
      ["grade-normal"],
      ["grade-age"],
      ["grade-kidney"],
      ["grade-severe"],
    ],
  },
  "kidney-dehydration-hypoxia": {
    version: "a3f27453ad7154dc",
    actions: [
      ["risk-factors"],
      ["oxygen-mechanism"],
      ["glomeruli"],
      ["oxygen-signal"],
      ["global-pattern"],
      ["summer-hydration", "夏天尤其要当心脱水。", "而老年人往往察觉不到口渴正在接受高血压治疗的人也是如此这两类人必须主动补水。"],
    ],
  },
  "alt-thirty-care-line": {
    version: "ef2720af7a455e50",
    actions: [
      ["know-nara-declaration", "日本肝脏学会《奈良宣言》建议 ALT 超过 30 就咨询家庭医生，不要等到 50。"],
    ],
  },
  "alt-cause-differential": {
    version: "308dc7f9efcd4c02",
    actions: [
      ["inspect-liver-ultrasound"],
      ["distinguish-liver-causes", "其他可能原因包括病毒性、酒精性或自身免疫性肝炎，以及肝硬化和肝癌。"],
    ],
  },
  "alt-cell-injury": {
    version: "14b43d1ead9610fb",
    actions: [
      ["understand-alt-enzyme"],
      ["understand-cell-fragments"],
      ["understand-liver-progression", "持续损伤可能导致肝硬化或肝癌，届时很难恢复。"],
    ],
  },
  "liver-friendly-hand-exercises": {
    version: "ac1f2616dd7ee27c",
    actions: [
      ["warm-up-marching", "热身：原地踏步，目标 20 次。", "摆臂原地踏，熟练后逐步加大动作幅度；手臂不只往前，也要往后摆。"],
      ["towel-back-pull", "坐在椅子上，双手握毛巾两端，往两侧拉紧。", "慢慢把毛巾拉向颈后，手肘往后带，目标 10 次。"],
      ["seated-knee-extension", "坐着抬起要练的腿，另一条腿压在上面，两脚踝互相对抗。", "反复屈伸膝盖，尽量伸到与地面平行，左右交替各做 10 次。"],
      ["heel-raise", "浅坐椅面，双脚稍内收，双手压膝增加阻力。", "慢慢抬起双脚跟，再更慢地放下，目标 10 次。"],
      ["towel-squat", "举臂向两侧拉开毛巾，挺直背，臀部后推下蹲，目标 10 次。"],
      ["calf-stretch", "放松：小腿拉伸，左右各 10～20 秒。", "后脚伸直、脚跟踩地，前腿膝盖微弯，保持 10～20 秒，左右交替。"],
    ],
  },
  "alt-care-pathway": {
    version: "2320828e8441ebc5",
    actions: [
      ["if-screening-follow-up", "体检要求复查时，趁医生解读结果时咨询。"],
      ["if-other-internal-medicine", "已因其他病看内科，可直接问接诊医生。"],
      ["if-neither", "否则去附近的消化内科，优先选能做超声的诊所。"],
      ["hospital-workup", "医生会检查肝炎病毒、询问饮酒量，条件允许时用超声查脂肪肝，必要时转专科。"],
    ],
  },
  "daily-supportive-call": {
    version: "c3643a616082eda1",
    actions: [
      ["call-family-friends", "每天给家人或朋友打 1 次电话。"],
      ["ask-how-are-you", "先问「你现在好不好？」"],
      ["ask-happy-thing", "再问「最近有没有什么开心的事？」"],
    ],
  },
  "otc-ingredient-overlap": {
    version: "4971d74d354e6daa",
    actions: [
      ["compare-active-ingredients", "即使药物用途不同，也要核对成分和作用是否重复。"],
      ["do-not-assume-otc-safe", "药物通过安全审查也不能随意混用。"],
    ],
  },
  "food-drink-interactions": {
    version: "d2079b7fae067ce9",
    actions: [
      ["use-water", "大多数药按要求用水或温水送服。"],
      ["check-caffeine-intake", "止咳药和鼻炎药可能含咖啡因，用咖啡送服可能引发心悸等副作用。"],
      ["notice-hidden-saint-johns-wort", "检查草本茶和健康食品是否含圣约翰草，它可能影响药效。"],
      ["plan-grapefruit-spacing", "葡萄柚可能增强部分药物的作用，影响可持续数天，错开时间也未必能避开。"],
    ],
  },
  "avoid-self-continuing-meds": {
    version: "97f6d705ef654604",
    actions: [
      ["assess-non-improvement", "非处方药用后不见好，别自行续用或换成同类药，以免出现副作用或漏诊。"],
    ],
  },
  "read-package-insert": {
    version: "7ba35b91a397cd03",
    actions: [
      ["read-full-insert", "用药前通读说明书。"],
      ["check-warning-sections", "重点核对「不可以做的事」和「需要咨询的事」。"],
      ["follow-use-period", "确认每次用量、每天次数和使用期限。", "症状不见好时别自行续用，在超过使用期限前咨询医生或药剂师。"],
    ],
  },
  "consult-pharmacist": {
    version: "8787ae7145991ebe",
    actions: [
      ["report-symptoms-and-medicines", "告诉药剂师在用的非处方药和补充剂、漏服情况及服药后身体变化。"],
      ["request-safety-check", "请药剂师核对药物种类、剂量、重复成分和危险搭配。"],
      ["ask-about-prescription", "处方有疑问时，药剂师会联系开方医生确认。"],
    ],
  },
  "elderly-medication-review": {
    version: "3f048dd985d1444c",
    actions: [
      ["review-medication-trend", "使用 6 种以上药物时，药物有害事件有增加的趋势。"],
      ["organize-dosing", "请药剂师帮忙安排分装或服药日历，必要时请医生重新评估用药。"],
    ],
  },
  "pancreatic-cancer-survival-contrast": {
    version: "18272a8e97a37d26",
    actions: [
      ["confirm-source-date"],
      ["confirm-manual-scope", "说明书全部讲的是怎么提前发现和该去哪里查。", "它没有讲治疗，也没有给出任何用药内容。"],
      ["compare-survival-figures"],
    ],
  },
  "pancreatic-anatomy-and-functions": {
    version: "5649cf6c5389dd33",
    actions: [
      ["pancreatic-location", "第一，胰腺在身体的深处。", "胰腺位于肝脏和胃的背后，是身体最深处的地方；大小大约只有 15 厘米。"],
      ["difficult-early-imaging"],
      ["metastatic-tendency", "第二，它太小，所以癌稍微一大就转移。", "胰腺很小，所以癌只是稍微变大一点就容易发生转移"],
      ["digestive-function"],
      ["insulin-function"],
    ],
  },
  "pancreatic-cancer-mortality-and-sources": {
    version: "c0951e80b670ce23",
    actions: [
      ["mortality-trend"],
      ["mortality-ranking"],
      ["mortality-source"],
      ["survival-chart-sources", "正文页那张 11% 与 80% 的对照图，图下注明的出处是 Japan Pancreatic Cancer Registry。", "背面那张 5 年生存率图，图下注明的出处是 Egawa et al. Pancreas 2012;41:985-992。"],
      ["survival-assumptions", "该对照图中胰腺癌的 5 年生存率约为 11%，在 1cm 以下发现时为 80%。"],
      ["unexplained-source-relationship"],
    ],
  },
  "pancreatic-cancer-early-tests": {
    version: "a39fbfa2f9b4b5a0",
    actions: [
      ["ct-detection"],
      ["endoscopic-ultrasound", "能发现更小的癌。", "内镜进不去胰腺，但可以把它放到紧挨着的胃或十二指肠里，照着超声高精细地观察胰腺。"],
      ["cytology-examination", "细胞学检查用细管采集胰腺分泌液，再用显微镜查找癌细胞。"],
    ],
  },
  "pancreatic-cancer-referral-and-risk-factors": {
    version: "2151ad693c9cae43",
    actions: [
      ["example-risk-factors"],
      ["risk-factor-categories"],
      ["referral-system", "符合风险因素时，当地医生可转介到能做精密检查的医院。"],
    ],
  },
  "pancreatic-cancer-visit-path": {
    version: "7a3659ebca29f7c3",
    actions: [
      ["prepare-memo", "把符合的风险因素记下来。"],
      ["visit-internal-medicine", "带着记录去附近内科就诊，优先选消化内科。"],
      ["initial-examinations"],
    ],
  },
  "contraceptive-usage": {
    version: "ab11d26c35020c18",
    actions: [
      ["take-cycle-regimen"],
      ["take-continuous-regimen"],
      ["place-system", "宫内黄体激素释放系统最长可放置 5 年，有望减少经量、缓解痛经。"],
      ["confirm-diagnosis"],
      ["check-price"],
      ["check-eligibility"],
      ["review-start"],
      ["consult-bone"],
      ["discuss-family", "也可以和家人一起到妇产科听取说明。"],
    ],
  },
  "finding-gynecologist": {
    version: "45f646fe2be631aa",
    actions: [
      ["use-society-directory", "在日本女性医学学会官网按地区查询专科医生。"],
      ["search-official", "再查诊所官网，看是否详细介绍月经、PMS 和避孕药。"],
    ],
  },
  "gynecology-consultation": {
    version: "9ca649cb1734aa14",
    actions: [
      ["complete-interview"],
      ["perform-ultrasound", "子宫与卵巢的超声检查——有痛经时，查明是否潜藏着子宫或卵巢的疾病至关重要。", "经阴道超声检查更精确，但抗拒的人可以选择腹部超声。"],
      ["identify-underlying-disease"],
      ["discuss-treatment-options"],
    ],
  },
  "menstrual-symptom-spectrum": {
    version: "567ece63883be745",
    actions: [
      ["understand-spectrum"],
      ["review-physical-symptoms", "身体症状包括全身痛、头痛、腰背痛、胸痛、腹痛、腹胀或腹泻。", "也可能出现眩晕、起身头晕、贫血、耳鸣、视物模糊、心悸或恶心。", "还可能有皮肤粗糙、肩颈僵硬、手脚发麻、水肿、增重、疲劳、潮热、发热、怕冷或身体沉重。"],
      ["review-mental-symptoms", "精神症状包括易怒、不安、紧张、混乱、低落、孤独、流泪、内疚、急躁、冲动、情绪失控或有自杀念头。", "睡眠、食欲、性欲、饮食偏好、注意力、记忆和判断力也可能变化。"],
    ],
  },
  "hormonal-fluctuation-mechanism": {
    version: "a7fc25c1271fe177",
    actions: [
      ["track-hormones"],
      ["stabilize-hormones", "改善思路是把体内性激素的量维持稳定。"],
      ["use-hormone-therapy"],
      ["observe-response"],
      ["allow-reproductive-rest"],
    ],
  },
  "heartburn-prevention": {
    version: "38feab20f8bbbe1a",
    actions: [
      ["upright-after-meal", "吃完饭后，避免弯腰或前倾，这会对胃部施加压力，使胃酸更容易回流。", "坐直或在沙发上靠坐，避免对胃部的额外挤压。"],
      ["loose-belt-and-weight"],
      ["avoid-alcohol-before-bed"],
      ["sleep-on-left-side"],
    ],
  },
  "h-pylori-screening": {
    version: "4d03664229068273",
    actions: [
      ["test-methods"],
      ["screening-settings-and-costs", "日本体检可查，费用约数百至 3,000 日元。", "也可到消化内科做内镜、呼气或粪便检查，费用为数千日元另加诊察费。", "经内镜诊断为慢性胃炎等情况可用保险，认定医可查日本幽门螺旋杆菌学会官网。"],
      ["cause-and-burden"],
      ["infection-course", "多在 5 岁左右感染，已有感染在 10 岁后很少自然消失。", "10 岁后新发感染多为一过性。"],
      ["family-screening"],
      ["early-detection-and-treatment"],
    ],
  },
  "urgent-care-signals": {
    version: "020768049a4af260",
    actions: [
      ["bleeding-signs"],
      ["systemic-warning-signs"],
      ["swallowing-and-mass-signs"],
      ["recurrent-pain-signs"],
      ["ulcer-pain-pattern", "若空腹胃痛、进食后缓解，可能与十二指肠溃疡有关，请医生评估用药，别只靠饮食调整。"],
    ],
  },
  "stomach-pain-management": {
    version: "0adfd303a6d834cb",
    actions: [
      ["avoid-frequent-analgesics"],
      ["control-protein-intake"],
      ["reduce-spicy-food", "辛辣食物会强烈刺激胃粘膜，导致胃部不适加剧。", "对于有胃痛症状的人，最好减少辛辣食物的摄入。"],
    ],
  },
  "functional-dyspepsia-check": {
    version: "2b0c96de45b63fde",
    actions: [
      ["frequent-burping"],
      ["hunger-pain"],
      ["early-fullness"],
      ["post-meal-bloating", "饭后胃胀"],
      ["post-meal-heaviness", "饭后胃部沉重"],
      ["post-meal-discomfort", "饭后不舒服"],
      ["post-meal-pain", "饭后胃疼"],
    ],
  },
  "cholesterol-intake-guideline-update": {
    version: "c8d1f9968db1392f",
    actions: [
      ["note-upper-limit-withdrawal", "日本自 2015 年起撤回膳食胆固醇摄入上限。"],
      ["note-absorption-difference", "个人吸收率在 20% 到 80% 之间，同样的摄入量对不同人的影响不同。"],
    ],
  },
  "egg-cholesterol-boundary": {
    version: "d044ce519e18e1a5",
    actions: [
      ["normal-cholesterol-eggs"],
      ["high-cholesterol-intake-target", "按《动脉硬化性疾患预防指南 2022》，胆固醇偏高者以每天摄入少于 200 毫克为目标。"],
    ],
  },
  "blood-lipid-reference-values": {
    version: "00de2568526d9d68",
    actions: [
      ["check-ldl", "LDL（坏胆固醇）参考值为 139 mg"],
      ["check-hdl", "HDL（好胆固醇）参考值为 40 mg"],
      ["check-triglycerides", "空腹甘油三酯参考值为 149 mg"],
    ],
  },
  "japan-diet-food-pattern": {
    version: "248216aa2caec0f7",
    actions: [
      ["limit-animal-fat-and-sugar"],
      ["eat-more-plant-and-fish-foods", "多吃鱼、大豆和豆制品、蔬菜、海藻、蘑菇和蒟蒻。", "用杂粮和麦类替换部分精制谷物，适量吃低甜度水果和乳制品，少放盐。"],
    ],
  },
  "morning-omega-3-approach": {
    version: "87541075f92116ca",
    actions: [
      ["morning-flaxseed-oil", "手册中的营养师早餐示例是在奶茶里加 1 小勺（约 5 克）亚麻仁油。"],
      ["use-fish-alternative", "也可用含 Omega-3 的青鱼或秋刀鱼替代。"],
    ],
  },
  "cholesterol-medical-care": {
    version: "124b224546f679c6",
    // 就医与遵医嘱提示已覆盖两个要点，原步骤仍可在说明中查看。
    actions: [],
  },
  "kimchi-simple-paste": {
    version: "e08eeec90f218721",
    intro: ["measure-ingredients", "番茄膏 4 大勺、甘酒 6 大勺、辣椒酱 略少于 4 大勺、醋 2 小勺、酱油 2 小勺、蒜（磨泥）1 小勺、细香菜（切碎）约 10g、鲣鱼末（磨成粉）约 4g、一味辣椒 1 小勺。"],
    actions: [
      ["mix-ingredients"],
    ],
  },
};
