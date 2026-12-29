# 品牌资产

生活指南的标记与社交预览。**源文件在这里，产物是从源文件渲出来的** ——
改设计改这里，然后重跑下面的命令，别直接改 PNG。

引擎是 [html-shot](https://github.com/rockbenben/aishort-skills/tree/main/skills/html-shot)
技能（`render.mjs` 渲染一张图，`icons.mjs` 把一个标记铺成一整套图标）。

## 设计

**标记 = 人 + 一本打开的生活手册 + 今日盖印。**

- 圆形代表人，纸页既是打开的手册，也是人的身体。把原先「身体上的日常动作」
  与「将《生活手册》变成可以照着做的卡片」两个产品特征融合成一个标记，
  不再像账号头像或运动软件。
- 右页的朱红方印对应每天的盖印，强调从阅读到行动。
- 配色沿用 `app/src/style.css`：朱 `#a82a24`、纸 `#fbf6ec`。无文字、细描边或渐变，
  浅深背景下都易辨认。
- **2026-12-29 改版**：以 256、48、32、24、16px 实际对照了旧半身、舒展、平臂、
  人与手册合体、人物手册五个方向；最终选择人与手册合体。16–32px 专用版放大头与印，
  增宽书脊缝，略减小圆角。`marks.html` 与 `candidate-*.svg` 保留 2026-10-29 的历史方案，
  不参与构建。
- 托盘使用 `mark-small.svg`。社交图、启动图引用同一个母版 `mark.svg`，
  不再靠 CSS 重画标记，避免升级时漏同步。

| 文件 | 是什么 |
| --- | --- |
| `mark.svg` | 标记母版（带圆角的方块） |
| `mark-small.svg` | 小尺寸专用图形：加大头与方印，减少圆角细节 |
| `icon-only.svg` | 启动图标（不透明、整块）：手机桌面的圆角由系统切，画了会被再切一次 |
| `icon-foreground.svg` / `icon-background.svg` | Android 自适应图标的前景/背景层（前景要缩进安全区） |
| `og.html` | 社交预览（1200×630） |
| `splash.html` | 启动画面（2732×2732） |
| `marks.html` | 候选对照页（定稿时挑标记用的，不参与构建） |
| `candidate-a.svg` / `candidate-b.svg` / `candidate-c.svg` | 那一轮的三个候选（`marks.html` 里对照用） |

## 重新生成

```bash
SKILL=<html-shot 技能目录>

# 网页图标：favicon.ico / favicon.svg / apple-touch-icon.png
node $SKILL/icons.mjs brand/mark.svg app/public --only ico,svg,apple --bg "#a82a24" \
  --small brand/mark-small.svg

# PWA 图标：app/public/icons/icon-192.png、icon-512.png
node $SKILL/icons.mjs brand/mark.svg app/public/icons --only pwa

# 社交预览：量化过（平面美术，256 色足够），少 130 KB 的离线包
node $SKILL/render.mjs brand/og.html app/public/og.png --palette --colors 256

# 桌面端图标：icon.ico / icon.icns / icon.png（electron-builder 直接认 build/）
node $SKILL/icons.mjs brand/mark.svg desktop/build --preset electron \
  --ico-frame 16=brand/mark-small.svg --ico-frame 20=brand/mark-small.svg \
  --ico-frame 24=brand/mark-small.svg --ico-frame 32=brand/mark-small.svg \
  --ico-frame 40=brand/mark.svg --ico-frame 48=brand/mark.svg --ico-frame 64=brand/mark.svg \
  --ico-frame 128=brand/mark.svg --ico-frame 256=brand/mark.svg

# 托盘图标：desktop/build/tray.png（256×256，Windows 托盘自己缩到 16–24px）
# 用**小尺寸简版** mark-small.svg：完整标记在那个尺寸会糊成一团
node $SKILL/render.mjs brand/mark-small.svg desktop/build/tray.png --width 256 --transparent

# 手机端：Capacitor 的资源生成器（读 mobile/assets/）
node $SKILL/render.mjs brand/icon-only.svg mobile/assets/icon-only.png --width 1024
node $SKILL/render.mjs brand/icon-foreground.svg mobile/assets/icon-foreground.png --width 1024 --transparent
node $SKILL/render.mjs brand/icon-background.svg mobile/assets/icon-background.png --width 1024
node $SKILL/render.mjs brand/splash.html mobile/assets/splash.png --width 2732
node $SKILL/render.mjs brand/splash.html mobile/assets/splash-dark.png --width 2732 --scheme dark
# 只保留精细模式的 4 层资源与深色启动图；logo.png 会触发简易模式，覆盖自适应前景，
# icon-source.png 不为当前打包工具使用。两者不再保留。
cd mobile && npx capacitor-assets generate --android --ios
```

渲完**看一眼图**再提交：字被裁了、字形回退了、某个资源 404 了，都只有看图才发现得了。
