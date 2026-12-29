/**
 * 浏览器级验收（共 23 项；22 个检查函数，checkStartupSyncRecovery 以正常/迁移中断各跑一次）：
 *
 *   1. 断网可完整使用一天                        → checkOffline
 *   2. .ics 导出为两条定时重复事件               → checkIcs（真机导入没法自动化，只能验文件本身）
 *   3. 导出 → 清空 → 导入后事件日志逐条一致       → checkEventsRoundTrip
 *   4. 活动图跟随 04:00 日界线                   → checkActivityDayBoundary
 *   5. 卡片上设的提醒存得住、也删得掉             → checkCardReminder
 *   6. 同步落点各自保存，WebDAV 凭据绑定来源      → checkSyncDestinations
 *   7. 中转服务写入授权与手动、自动同步缓存       → checkHttpSyncCache
 *   8. 手机提醒排程失败后可重试                   → checkNativeReminderRetry
 *   9. 桌面设置页退出时释放更新订阅               → checkDesktopUpdateSubscription
 *  10. 移出/放回默认/周期撤销/批量撤销的提醒生命周期 → checkReminderLifecycle
 *  11. 今天不做只跳过当天，可撤销，移出日常才是永久 → checkSkipToday
 *  12. 生病模式暂停动作与提醒，切回后恢复          → checkPausedRoutine
 *  13. 展开的卡：点别处收起，标记完成也收起            → checkCardCollapse
 *  14. 计时器：形态对、读数在走、暂停与重置        → checkTimer
 *  15. 分步计时：按步走、读数在走、暂停与重置      → checkStepTimer
 *  16. 点导航就到该去的地方                       → checkNavigation
 *  17. 导入备份后清单跟着换                       → checkImportRefreshesRoutine
 *  18. 坏提醒条目不阻断首屏和旧卡提醒迁移          → checkStartupWithBadReminder
 *  19. 首屏提醒准备完成后才自动同步                → checkStartupSyncWaitsForReminders
 *  20. 首屏 503 后点击重试可恢复自动同步（含迁移中断）→ checkStartupSyncRecovery
 *  21. 备份导入期间保存提醒不覆盖新列表            → checkReminderEditDuringImport
 *  22. 导入和编辑期间收到 409 后保留提醒           → checkReminderImportDuringSyncConflict
 *
 * 每项检查都用自己的浏览器 context，互不污染（事件日志存在 IndexedDB 里）。
 */
import { readFile, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { decryptPayload, deriveSecret, encryptPayload } from "../../app/src/data/sync-crypto.ts";
import { validatePayload } from "../../app/src/data/validate.ts";
import { validateIcs } from "./ics-rules.mjs";
import {
  countLoadedImages,
  expandCard,
  findFileInput,
  gotoTab,
  readCacheEntries,
  readRecordCount,
  expandLog,
  seedToday,
  settleImages,
  waitForCards,
  waitForStoredReminder,
} from "./helpers.mjs";

/* ------------------------------------------------------------------ */
/* 工具                                                                */
/* ------------------------------------------------------------------ */

function normalize(text) {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** 页面上可见的 <main>（今天视图的卡片区）的文字。 */
async function mainText(page) {
  return await page.getByRole("main").first().innerText();
}

/** 每张卡（<article>）的文字，顺序与页面一致。 */
async function readArticles(page) {
  const articles = page.getByRole("article");
  const n = await articles.count();
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(normalize(await articles.nth(i).innerText()));
  }
  return out;
}

/**
 * 逐张展开卡片，数一数步骤图。
 * 步骤图只在展开态出现（Card.tsx 里只有 steps[].images 会被渲染），
 * 所以必须真的点开。
 */
async function measureCardImages(page) {
  const articles = page.getByRole("article");
  const n = await articles.count();
  let total = 0;
  let loaded = 0;
  let cardsWithImages = 0;

  for (let i = 0; i < n; i++) {
    const card = articles.nth(i);
    await card.scrollIntoViewIfNeeded().catch(() => {});
    await expandCard(card);
    const imgs = await card.locator("img").count();
    if (imgs === 0) continue;
    cardsWithImages += 1;
    total += imgs;
    loaded += await settleImages(page, card);
  }
  return { cards: n, cardsWithImages, total, loaded };
}

/* ------------------------------------------------------------------ */
/* 1. 断网可完整使用一天                                               */
/* ------------------------------------------------------------------ */

export async function checkOffline({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const details = [];
  const failures = [];

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    const seeded = await seedToday(page);
    details.push(`在线首次加载成功，今天放了 ${seeded} 张`);

    // Service Worker 必须真的激活并接管页面，否则断网重载就是白屏
    const sw = await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) {
        return { ok: false, reason: "浏览器不支持 Service Worker" };
      }
      const timeout = new Promise((r) =>
        setTimeout(() => r({ ok: false, reason: "等 Service Worker 激活超时（20s）" }), 20000),
      );
      const ready = navigator.serviceWorker.ready.then(async (reg) => {
        // ready 解析时 worker 可能还停在 activating —— 预缓存没做完，
        // 必须等到 activated 才算稳
        const worker = reg.active;
        if (worker && worker.state !== "activated") {
          await new Promise((res) => {
            const onChange = () => {
              if (worker.state === "activated") res();
            };
            worker.addEventListener("statechange", onChange);
            setTimeout(res, 15000);
          });
        }
        return {
          ok: true,
          state: reg.active?.state ?? "none",
          scope: reg.scope,
        };
      });
      return Promise.race([ready, timeout]);
    });
    if (!sw.ok) throw new Error(sw.reason);
    if (sw.state !== "activated") {
      throw new Error(`Service Worker 状态是 ${sw.state}，不是 activated（预缓存可能没做完）`);
    }
    details.push(`Service Worker 已激活（state=${sw.state}，scope=${sw.scope}）`);

    // reload 一次让页面被 SW 接管
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, {
      timeout: 20000,
    });
    await waitForCards(page);
    details.push("页面已被 Service Worker 接管");

    // 预缓存里必须有卡片数据与图片
    const cached = await readCacheEntries(page);
    const cachedImages = cached.filter((u) => u.startsWith("/media/"));
    if (!cached.includes("/cards.json")) {
      failures.push("预缓存里没有 /cards.json，断网后拿不到卡片数据");
    }
    if (cachedImages.length === 0) {
      failures.push("预缓存里没有任何 /media/ 图片，断网后步骤图出不来");
    }
    details.push(
      `预缓存 ${cached.length} 项（其中 /media/ 图片 ${cachedImages.length} 张）`,
    );

    // 在线基线
    const onlineMain = normalize(await mainText(page));
    const onlineArticles = await readArticles(page);
    if (onlineArticles.length === 0) {
      throw new Error(
        "今天一张卡都没有（cards.json 可能是空的，或者 App 没渲染卡片）——基线无从谈起",
      );
    }
    const onlineImages = await measureCardImages(page);
    details.push(
      `在线：${onlineArticles.length} 张卡，步骤图 ${onlineImages.loaded}/${onlineImages.total} 张加载成功`,
    );

    // 断网重载
    await context.setOffline(true);
    try {
      try {
        await page.reload({ waitUntil: "load", timeout: 20000 });
      } catch (err) {
        throw new Error(
          `断网后重载失败：${err?.message ?? err}\n` +
            "      （Service Worker 没接管这次导航，navigateFallback 可能没生效）",
        );
      }
      await waitForCards(page);
      const offlineMain = normalize(await mainText(page));
      const offlineArticles = await readArticles(page);
      const offlineImages = await measureCardImages(page);
      details.push(
        `断网：${offlineArticles.length} 张卡，步骤图 ${offlineImages.loaded}/${offlineImages.total} 张加载成功`,
      );

      // 卡片文字（含标题、剂量、禁忌）要跟在线时一致
      if (offlineArticles.length !== onlineArticles.length) {
        failures.push(
          `断网后卡片数量变了：在线 ${onlineArticles.length} 张，断网 ${offlineArticles.length} 张`,
        );
      } else {
        for (let i = 0; i < onlineArticles.length; i++) {
          if (offlineArticles[i] !== onlineArticles[i]) {
            failures.push(
              `断网后第 ${i + 1} 张卡的文字变了。\n      在线：${onlineArticles[i].slice(0, 120)}\n      断网：${offlineArticles[i].slice(0, 120)}`,
            );
            break;
          }
        }
      }
      if (onlineMain !== offlineMain) {
        failures.push("断网后卡片区的文字与在线时不一致（卡片标题/剂量/禁忌没原样渲染）");
      }

      // 步骤图必须真的加载出来（naturalWidth > 0，不是占位）
      if (offlineImages.loaded < 1) {
        failures.push(
          `断网后没有任何步骤图加载成功（${offlineImages.loaded}/${offlineImages.total}）`,
        );
      } else if (offlineImages.loaded < onlineImages.loaded) {
        failures.push(
          `断网后加载成功的步骤图比在线时少：在线 ${onlineImages.loaded} 张，断网 ${offlineImages.loaded} 张`,
        );
      }

      // 手册也要能离线翻：目录来自 cards.json 索引，全文与图片在预缓存里。
      // 这条同时守着「路由拆包后的 Manual chunk 必须进预缓存」。
      await gotoTab(page, "手册");
      await page.waitForSelector(".lg-arts", { timeout: 20000 });
      const listText = normalize(await page.locator(".lg-arts").innerText());
      if (listText.length < 10) failures.push("断网后手册目录是空的");
      await page.locator(".lg-art").first().click();
      await page.waitForSelector(".lg-sec-h", { timeout: 20000 });
      const articleText = normalize(await page.locator(".lg-read").innerText());
      if (articleText.length < 50) {
        failures.push("断网后手册文章正文没有渲染出来");
      } else {
        details.push("断网：手册目录与文章都能打开");
      }
    } finally {
      await context.setOffline(false);
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return { id: "offline", title: "断网可完整使用一天", details, failures };
}

/* ------------------------------------------------------------------ */
/* 2. .ics 文件本身对不对                                               */
/* ------------------------------------------------------------------ */

export async function checkIcs({ browser, baseURL }) {
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  const details = [];
  const failures = [];

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    await gotoTab(page, "设置");

    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 15000 }),
      page.getByRole("button", { name: /导出日历/ }).first().click(),
    ]);
    const file = await download.path();
    if (!file) throw new Error("点「导出日历（.ics）」没有产生下载");
    details.push(`下载到 ${download.suggestedFilename()}`);

    const text = await readFile(file, "utf8");
    const verdict = validateIcs(text);
    details.push(...verdict.details);
    failures.push(...verdict.failures);
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return { id: "ics", title: ".ics 导出为两条定时重复事件", details, failures };
}

/* ------------------------------------------------------------------ */
/* 3. 导出 → 清空 → 导入，逐条一致                                      */
/* ------------------------------------------------------------------ */

function eventKey(e) {
  return JSON.stringify([e.eventId, e.date, e.cardId, e.variant, e.ts]);
}

function sortedEvents(events) {
  return (events ?? []).map(eventKey).sort();
}

export async function checkEventsRoundTrip({ browser, baseURL }) {
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const details = [];
  const failures = [];

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    await seedToday(page);

    // 勾 2～3 张卡
    const available = await page.getByRole("button", { name: /标记完成/ }).count();
    if (available < 2) {
      throw new Error(`今天只看到 ${available} 张可勾选的卡，不足以做往返验证`);
    }
    const n = Math.min(3, available);
    for (let i = 0; i < n; i++) {
      await page.getByRole("button", { name: /标记完成/ }).first().click();
      await page
        .getByRole("button", { name: /取消完成/ })
        .nth(i)
        .waitFor({ timeout: 10000 });
    }
    details.push(`在「今天」页勾选了 ${n} 张卡`);

    await gotoTab(page, "设置");
    await page.getByText(/当前记录/).first().waitFor({ timeout: 10000 });

    const morning = page.locator(".lg-remblock").filter({
      has: page.getByRole("radiogroup", { name: "早晨提醒方式" }),
    });
    await morning.getByRole("radio", { name: "每周" }).click();
    const selectedDays = morning.getByRole("button", { pressed: true });
    await selectedDays.first().waitFor();
    const dayLabels = await selectedDays.evaluateAll((buttons) =>
      buttons.map((button) => button.getAttribute("aria-label")),
    );
    for (const name of dayLabels) {
      await morning.getByRole("button", { name, pressed: true }).click();
      await morning.getByRole("button", { name, pressed: false }).waitFor();
    }
    await morning.getByText(/排不出下一次/).waitFor();

    const before = await readRecordCount(page);
    if (before !== n) {
      failures.push(`勾选后「当前记录」是 ${before} 条，期望 ${n} 条`);
    }

    // 导出
    const [dl1] = await Promise.all([
      page.waitForEvent("download", { timeout: 15000 }),
      page.getByRole("button", { name: "导出数据", exact: true }).click(),
    ]);
    const file1 = await dl1.path();
    if (!file1) throw new Error("点「导出数据」没有产生下载文件");
    const backup1 = JSON.parse(await readFile(file1, "utf8"));
    const reminder = backup1.reminders?.find((item) => item.id === "morning");
    if (reminder?.mode !== "weekly" || reminder.days?.length !== 0) {
      failures.push("备份未保留取消所有星期后的早晨提醒");
    }
    if (!Array.isArray(backup1.events)) {
      failures.push("导出的 JSON 里没有 events 数组");
    }
    if (backup1.events?.length !== n) {
      failures.push(
        `导出的 JSON 里有 ${backup1.events?.length} 条记录，期望 ${n} 条`,
      );
    }
    details.push(`导出 ${dl1.suggestedFilename()}（${backup1.events?.length ?? 0} 条）`);

    // 清空
    // 清空是不可撤销的，App 会先问一句（window.confirm）—— 这里替用户答「是」。
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "清空记录", exact: true }).click();
    await page.getByText(/已清空/).first().waitFor({ timeout: 10000 });
    const cleared = await readRecordCount(page);
    if (cleared !== 0) {
      failures.push(`点「清空记录」后仍是 ${cleared} 条，期望 0 条`);
    }
    details.push("清空记录 → 0 条");

    // 导入刚导出的那份
    // 导入是替换不是合并，App 会先问一句（window.confirm）—— 这里替用户答「是」。
    page.once("dialog", (d) => d.accept());
    const input = await findFileInput(page);
    await input.setInputFiles(file1);
    await page.getByText(/已导入\s*\d+\s*条记录/).first().waitFor({ timeout: 10000 });
    const after = await readRecordCount(page);
    if (after !== n) {
      failures.push(`导入后「当前记录」是 ${after} 条，期望 ${n} 条`);
    }
    details.push(`导入 → ${after} 条`);

    // 再导出一次，逐条比对
    const [dl2] = await Promise.all([
      page.waitForEvent("download", { timeout: 15000 }),
      page.getByRole("button", { name: "导出数据", exact: true }).click(),
    ]);
    const file2 = await dl2.path();
    if (!file2) throw new Error("第二次点「导出数据」没有产生下载文件");
    const backup2 = JSON.parse(await readFile(file2, "utf8"));
    const restored = backup2.reminders?.find((item) => item.id === "morning");
    if (restored?.mode !== "weekly" || restored.days?.length !== 0) {
      failures.push("恢复后早晨提醒的星期选择发生变化");
    } else {
      details.push("取消最后一个星期后，提醒仍能导出并恢复。");
    }

    const a = sortedEvents(backup1.events);
    const b = sortedEvents(backup2.events);
    if (a.length !== b.length) {
      failures.push(`导入前后记录条数不一致：导出时 ${a.length} 条，再导出 ${b.length} 条`);
    } else {
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
          failures.push(
            `第 ${i + 1} 条记录导入前后不一致：\n      导出时 ${a[i]}\n      导入后 ${b[i]}`,
          );
          break;
        }
      }
    }
    if (a.length === b.length && a.every((x, i) => x === b[i])) {
      details.push(`逐条比对：${a.length} 条记录（eventId/date/cardId/variant/ts）完全一致`);
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return { id: "events", title: "导出 → 清空 → 导入后事件日志逐条一致", details, failures };
}

export async function checkActivityDayBoundary({ browser, baseURL }) {
  const context = await browser.newContext({ timezoneId: "Asia/Shanghai" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const failures = [];
  const details = [];
  try {
    await page.clock.install({ time: new Date("2026-11-19T03:59:00+08:00") });
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    await seedToday(page);
    await page.locator('.lg-day-date[datetime="2026-11-18"]').waitFor();
    await page.getByRole("button", { name: /标记完成/ }).first().click();
    const dots = page.locator(".lg-overview .lg-dot");
    await dots.last().waitFor();
    const tail = () => dots.evaluateAll((nodes) =>
      nodes.slice(-2).map((node) => node.hasAttribute("data-on")));
    const before = await tail();
    if (before[0] || !before[1]) throw new Error(`03:59 盖章后最后一格应点亮，实际为 ${before}`);

    await page.clock.fastForward(60_000);
    await page.locator('.lg-day-date[datetime="2026-11-19"]').waitFor();
    const after = await tail();
    if (!after[0] || after[1]) throw new Error(`04:00 翻日后点亮的格应左移，实际为 ${after}`);
    details.push("03:59 盖章点亮最后一格，跨过 04:00 后日期和印迹一起翻日。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return { id: "activity-day-boundary", title: "活动图跟随 04:00 日界线", details, failures };
}

export async function checkDesktopUpdateSubscription({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const failures = [];
  const details = [];
  try {
    await page.addInitScript(() => {
      const listeners = new Set();
      window.testDesktopUpdates = {
        count: () => listeners.size,
        push: (status) => {
          for (const listener of listeners) listener(status);
        },
      };
      window.lifeGuide = {
        isDesktop: true,
        updateStatus: async () => ({ state: "idle" }),
        onUpdateChanged: (listener) => {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
      };
    });
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    const waitForListenerCount = (count) => page.waitForFunction(
      (expected) => window.testDesktopUpdates.count() === expected,
      count, { timeout: 5000 },
    );
    for (let index = 0; index < 3; index++) {
      await gotoTab(page, "设置");
      await page.getByText("还没检查过更新", { exact: true }).waitFor();
      await waitForListenerCount(1);
      await page.evaluate((version) => {
        window.testDesktopUpdates.push({ state: "available", version });
      }, `9.8.${index}`);
      await page.getByRole("button", { name: "下载更新" }).waitFor();
      await gotoTab(page, "今天");
      await page.getByRole("heading", { name: "今天", exact: true }).waitFor();
      await waitForListenerCount(0);
    }
    details.push("反复打开设置，每次只有一个更新监听器，能收到状态推送，离开后监听器为零。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return { id: "desktop-update-subscription", title: "桌面设置页退出时释放更新订阅", details, failures };
}

/* ------------------------------------------------------------------ */
/* 4. 卡片上设的提醒：存得住、看得见、删得掉                            */
/* ------------------------------------------------------------------ */

export async function checkCardReminder({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const details = [];
  const failures = [];

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    await seedToday(page);

    // 展开第一张卡，在卡上设一条「每周 08:30」的提醒
    const card = page.getByRole("article").first();
    await expandCard(card);
    const edit = card.getByRole("button", { name: "设提醒" });
    const editor = card.getByRole("form", { name: "编辑卡片提醒" });
    await edit.press("Enter");
    await editor.waitFor();
    if (!(await editor.getByRole("radio", { checked: true }).evaluate((el) => el === document.activeElement))) {
      failures.push("打开提醒编辑器后，焦点没有移到已选方式。");
    }
    await editor.getByRole("button", { name: "取消" }).press("Enter");
    if (!(await edit.evaluate((el) => el === document.activeElement))) {
      failures.push("取消编辑后，焦点没有回到设提醒按钮。");
    }
    await edit.press("Enter");

    const daily = editor.getByRole("radio", { name: "每天" });
    await daily.click();
    await daily.focus();
    await page.keyboard.press("ArrowRight");
    const weekly = editor.getByRole("radio", { name: "每周", exact: true });
    if (!(await weekly.isChecked()) || !(await weekly.evaluate((el) => el === document.activeElement))) {
      failures.push("按右方向键没有选中每周并移到该选项。");
    }

    await editor.getByRole("radio", { name: "隔几天", exact: true }).click();
    const interval = editor.getByRole("spinbutton", { name: "每隔几天" });
    for (const value of ["61", "1.5", ""]) {
      await interval.fill(value);
      await editor.getByRole("button", { name: "保存" }).click();
      await editor.getByText("请输入 1 到 60 之间的整数。").waitFor({ timeout: 5000 });
      if (!(await interval.evaluate((el) => el === document.activeElement && !el.validity.valid))) {
        failures.push(`提醒间隔 ${JSON.stringify(value)} 未拦截或焦点未定位到输入框。`);
      }
    }
    await interval.fill("60");
    await editor.getByText("请输入 1 到 60 之间的整数。").waitFor({ state: "hidden" });
    details.push("卡片提醒支持方向键，取消后恢复焦点，无效间隔无法提交。");

    await weekly.click();
    await card.getByLabel("提醒时刻").fill("08:30");
    await card.getByRole("button", { name: "保存" }).click();

    await card.locator(".lg-remval").filter({ hasText: "08:30" }).waitFor();
    const row = await card.innerText();
    if (!/每周/.test(row) || !/08:30/.test(row)) {
      failures.push(`保存之后卡上那一行没显示时间（当前文字：${row.slice(0, 400)}）`);
    } else {
      details.push("卡上那一行显示了：每周… 08:30");
    }

    // 等它真的落进 IndexedDB 再刷新：界面变了不等于存下来了，
    // 刷新太快会把还没落库的那次写丢掉（CI 上偶发过，见 waitForStoredReminder）。
    const stored = await waitForStoredReminder(page, "08:30");
    if (!stored) {
      failures.push("点了保存之后，提醒没落进 IndexedDB（存不住）");
    } else {
      details.push("提醒已落进 IndexedDB");
    }

    // 重开 App：提醒得还在（存在 IndexedDB 里）
    await page.reload({ waitUntil: "load" });
    await waitForCards(page);
    const again = page.getByRole("article").first();
    await again.waitFor({ timeout: 10000 });
    await expandCard(again);
    const row2 = await again.innerText();
    if (!/08:30/.test(row2)) {
      failures.push("重开 App 后那条提醒没了（没存住）");
    } else {
      details.push("重开 App 后提醒还在");
    }

    // 设置页要看得见它
    await gotoTab(page, "设置");
    await page.getByText(/绑在卡上的提醒/).first().waitFor({ timeout: 10000 });
    details.push("设置页列出了绑在卡上的提醒");

    const slotMode = page.getByRole("radiogroup", { name: "早晨提醒方式" });
    await slotMode.getByRole("radio", { name: "每天" }).focus();
    await page.keyboard.press("ArrowRight");
    const slotWeekly = slotMode.getByRole("radio", { name: "每周", checked: true });
    await slotWeekly.waitFor();
    await page.keyboard.press("ArrowRight");
    const slotInterval = page.locator(".lg-remblock").filter({ has: slotMode })
      .getByRole("spinbutton", { name: "每隔几天" });
    const oldInterval = Number(await slotInterval.inputValue());
    await slotInterval.fill("61");
    await slotInterval.blur();
    await page.getByText("请输入 1 到 60 之间的整数。").waitFor({ timeout: 5000 });
    const slotBefore = (await readSettings(page, ["reminders"])).reminders.find((r) => r.id === "morning");
    if (slotBefore?.everyDays !== oldInterval) failures.push("设置页把无效间隔写进了数据库。");
    await slotInterval.fill("60");
    await slotInterval.blur();
    const saveDeadline = Date.now() + 5000;
    let intervalSaved = false;
    while (Date.now() < saveDeadline && !intervalSaved) {
      const { reminders } = await readSettings(page, ["reminders"]);
      intervalSaved = reminders.some((r) => r.id === "morning" && r.everyDays === 60);
      if (!intervalSaved) await page.waitForTimeout(50);
    }
    if (intervalSaved) details.push("设置页拒绝无效间隔，有效整数在离开输入框后保存。");
    else failures.push("设置页没有保存有效的提醒间隔。");

    // 删掉它
    await page.getByRole("button", { name: "删掉" }).first().click();
    await page
      .getByText(/绑在卡上的提醒/)
      .first()
      .waitFor({ state: "detached", timeout: 10000 })
      .catch(() => {});
    const stillThere = await page.getByText(/绑在卡上的提醒/).count();
    if (stillThere > 0) {
      failures.push("在设置页删掉了，但列表还在");
    } else {
      details.push("在设置页删掉了");
    }

    // 删了之后重开也不能回来
    await page.reload({ waitUntil: "load" });
    // 刷新后停在原来那一页（页面跟着地址栏走，见 app/src/main.tsx 的 tabFromHash），
    // 所以先回到今天页，等卡片渲染出来再去看设置页
    await gotoTab(page, "今天");
    await waitForCards(page);
    await gotoTab(page, "设置");
    await page.getByText(/绑在卡上的提醒/).first().waitFor({ timeout: 5000 }).catch(() => {});
    const back = await page.getByText(/绑在卡上的提醒/).count();
    if (back > 0) {
      failures.push("删掉之后重开 App，那条提醒又回来了");
    } else {
      details.push("删掉之后重开也没回来");
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return { id: "card-reminder", title: "卡片上设的提醒存得住、也删得掉", details, failures };
}

export async function checkSyncDestinations({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const details = [];
  const failures = [];
  const dav = "https://dav.example.test/dav/";
  const relay = "https://sync.example.test";

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    await writeSettings(page, {
      syncEnabled: true,
      syncKind: "webdav",
      syncServer: dav,
      syncUser: "test-user",
      syncPassword: "test-password",
      syncLastSpace: `webdav|${dav}|test-space`,
      syncLastAt: Date.now(),
    });
    await gotoTab(page, "设置");
    const select = page.locator(".lg-syncselect");
    const davAddress = page.getByLabel(/网盘地址/);
    const password = page.getByLabel(/^应用密码/);
    await davAddress.waitFor();

    await select.selectOption("http");
    const relayAddress = page.getByLabel("同步服务地址");
    if (await relayAddress.inputValue() !== "") throw new Error("中转服务继承了网盘地址");
    await relayAddress.fill(relay);
    await relayAddress.press("Tab");
    await select.selectOption("webdav");
    if (await davAddress.inputValue() !== dav || await password.inputValue() !== "test-password") {
      throw new Error("切回网盘时没有恢复该落点自己的地址和凭据");
    }

    await davAddress.fill("https://other.example.test/dav/");
    await davAddress.press("Tab");
    if (await password.inputValue() !== "") throw new Error("更换网盘来源后仍保留旧密码");
    const { syncPreferences } = await readSettings(page, ["syncPreferences"]);
    if (
      syncPreferences?.kind !== "webdav" ||
      syncPreferences.destinations.http.serverUrl !== relay ||
      syncPreferences.destinations.webdav.serverUrl !== "https://other.example.test/dav/" ||
      syncPreferences.destinations.webdav.user !== "" ||
      syncPreferences.destinations.webdav.password !== ""
    ) {
      throw new Error("后台读取的配置没有按落点隔离地址和凭据");
    }
    details.push("旧设置可读，切换落点后独立保存，更换网盘来源会清掉账号和密码。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return { id: "sync-destinations", title: "同步落点各自保存，WebDAV 凭据绑定来源", details, failures };
}

export async function checkHttpSyncCache({ browser, baseURL }) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const failures = [];
  const details = [];
  const relay = new URL("/fixture-sync", baseURL).href;
  const token = "browser-fixture-write-token";
  const requests = [];
  let snapshot = null;
  try {
    await page.route(`${relay}/blob/**`, async (route) => {
      const request = route.request();
      const method = request.method();
      const headers = request.headers();
      requests.push({ method, auth: headers.authorization, condition: headers["if-none-match"] });
      if (method === "PUT") {
        if (headers.authorization !== `Bearer ${token}`) {
          return route.fulfill({ status: 401 });
        }
        snapshot = { ...request.postDataJSON(), rev: 1, updatedAt: Date.now() };
        return route.fulfill({ json: { ok: true, rev: 1 } });
      }
      if (!snapshot) return route.fulfill({ status: 404 });
      if (headers["if-none-match"] === "1") return route.fulfill({ status: 304 });
      return route.fulfill({ json: snapshot });
    });
    await page.clock.install();
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    await page.locator(".lg-overview").first().waitFor();
    await gotoTab(page, "设置");
    await page.getByRole("checkbox", { name: "开启同步" }).check();
    await page.locator(".lg-syncselect").selectOption("http");
    const server = page.getByLabel("同步服务地址");
    await server.fill(relay);
    await page.getByLabel(/^写入令牌/).fill(token);
    await page.getByLabel(/^同步口令/).fill("仅供浏览器验收的同步口令");
    const sync = page.getByRole("main").getByRole("button", { name: "立即同步", exact: true });
    await sync.click();
    await page.getByText("同步完成：两台设备的数据已经一样。", { exact: true }).waitFor();
    await sync.click();
    await page.getByText("同步完成：没有要传的改动。", { exact: true }).waitFor();

    const automatic = page.waitForResponse((response) =>
      response.url().startsWith(`${relay}/blob/`) && response.status() === 304);
    await page.clock.fastForward(6 * 60 * 1000);
    await automatic;
    if (requests.length !== 4 || requests.map(({ method }) => method).join(",") !== "GET,PUT,GET,GET" ||
        requests[1].auth !== `Bearer ${token}` ||
        requests.some(({ method, auth }) => method === "GET" && auth) ||
        requests[2].condition !== undefined || requests[3].condition !== "1") {
      throw new Error("令牌没有仅在 PUT 中发送，或自动同步未复用手动同步验证的版本");
    }
    details.push("在设置中填写中转服务令牌，手动同步完成写入，后续自动同步只取 304。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return { id: "http-sync-cache", title: "中转服务写入授权与手动、自动同步缓存", details, failures };
}

export async function checkNativeReminderRetry({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const failures = [];
  const details = [];
  try {
    await page.addInitScript(() => {
      const pending = new Map([[100, { id: 100, title: "已有提醒" }]]);
      window.testReminderPlugin = { pending, reject: true };
      // 保持故障直到点下重试，避免首屏异步加载清单引发的重排提前恢复。
      window.addEventListener("click", (event) => {
        if (event.target.closest("button")?.textContent.trim() === "重试排程") {
          window.testReminderPlugin.reject = false;
        }
      }, true);
      window.Capacitor = {
        isNativePlatform: () => true,
        Plugins: {
          LocalNotifications: {
            checkPermissions: async () => ({ display: "granted" }),
            getPending: async () => ({ notifications: [...pending.values()] }),
            schedule: async ({ notifications }) => {
              if (window.testReminderPlugin.reject) throw new Error("系统暂时不可用");
              for (const notification of notifications) pending.set(notification.id, notification);
            },
            cancel: async ({ notifications }) => {
              for (const { id } of notifications) pending.delete(id);
            },
          },
        },
      };
    });
    await page.goto(baseURL + "/#settings", { waitUntil: "load" });
    const message = page.getByText("提醒设置已保存，系统未能完成排程。");
    await message.waitFor();
    const before = await page.evaluate(() => [...window.testReminderPlugin.pending.keys()]);
    if (before.length !== 1 || before[0] !== 100) throw new Error("提交失败后原系统提醒未保留");
    await page.getByRole("button", { name: "重试排程" }).click();
    await message.waitFor({ state: "hidden" });
    const after = await page.evaluate(() => [...window.testReminderPlugin.pending.keys()]);
    if (!after.length || after.includes(100)) throw new Error("重试后未用新排程替换旧提醒");
    details.push("通过模拟原生桥验证提交失败保留旧提醒，设置页重试成功后才替换。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return { id: "native-reminder-retry", title: "手机提醒排程失败后可重试", details, failures };
}

/* ------------------------------------------------------------------ */
/* 5. 提醒生命周期：调顺序移出、放回默认、周期撤销、批量撤销             */
/* ------------------------------------------------------------------ */

async function writeSettings(page, entries) {
  await page.evaluate(
    (entries) =>
      new Promise((res, rej) => {
        const r = indexedDB.open("life-guide-v2");
        r.onsuccess = () => {
          const tx = r.result.transaction("settings", "readwrite");
          const store = tx.objectStore("settings");
          for (const [key, value] of Object.entries(entries)) store.put({ key, value });
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        };
        r.onerror = () => rej(r.error);
      }),
    entries,
  );
}

async function readSettings(page, keys) {
  return await page.evaluate(
    (keys) =>
      new Promise((res, rej) => {
        const r = indexedDB.open("life-guide-v2");
        r.onsuccess = () => {
          const store = r.result.transaction("settings", "readonly").objectStore("settings");
          const out = {};
          let left = keys.length;
          for (const key of keys) {
            const req = store.get(key);
            req.onsuccess = () => {
              out[key] = req.result?.value;
              if (--left === 0) res(out);
            };
            req.onerror = () => rej(req.error);
          }
        };
        r.onerror = () => rej(r.error);
      }),
    keys,
  );
}

async function readEvents(page) {
  return await page.evaluate(
    () =>
      new Promise((res, rej) => {
        const r = indexedDB.open("life-guide-v2");
        r.onsuccess = () => {
          const req = r.result.transaction("events", "readonly").objectStore("events").getAll();
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
        };
        r.onerror = () => rej(r.error);
      }),
  );
}

async function writeEvents(page, events) {
  await page.evaluate(
    (events) =>
      new Promise((res, rej) => {
        const r = indexedDB.open("life-guide-v2");
        r.onsuccess = () => {
          const tx = r.result.transaction("events", "readwrite");
          const store = tx.objectStore("events");
          store.clear();
          for (const e of events) store.put(e);
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        };
        r.onerror = () => rej(r.error);
      }),
    events,
  );
}

/**
 * 把「我的日常」换成写死的几张卡。
 *
 * **为什么直接写库**：走界面（加自己的习惯 / 放回默认）只能得到
 * 「默认清单那几张」，而默认清单在今天页看到哪几张**取决于现在几点**
 * （早/日/晚各不同）—— 跑验收的时间不同，看到的也不同，检查就没法预期。
 * 直接写 settings 里的 myRoutine 才定得下来。
 *
 * **写完要 reload**：App 启动时读一次清单，库里改了它不知道。
 */
async function setRoutine(page, ids) {
  await page.evaluate(
    (ids) =>
      new Promise((res, rej) => {
        const r = indexedDB.open("life-guide-v2");
        r.onsuccess = () => {
          const db = r.result;
          const tx = db.transaction("settings", "readwrite");
          const store = tx.objectStore("settings");
          const put = (value) =>
            new Promise((ok, bad) => {
              const g = store.get("myRoutine");
              g.onsuccess = () => {
                const row = g.result;
                store.put({
                  key: "myRoutine",
                  value,
                  updatedAt: row?.updatedAt ?? Date.now(),
                });
                ok();
              };
              g.onerror = () => bad(g.error);
            });
          put(ids).then(() => {
            tx.oncomplete = () => {
              db.close();
              res();
            };
            tx.onerror = () => rej(tx.error);
          }, rej);
        };
        r.onerror = () => rej(r.error);
      }),
    ids,
  );
  await page.reload({ waitUntil: "load" });
  await waitForCards(page);
}

const CARD_REMINDER_BASES = [
  { id: "morning", cardId: null, label: "早晨", mode: "daily", time: "07:00", slot: "morning", on: true },
  { id: "evening", cardId: null, label: "晚间", mode: "daily", time: "21:00", slot: "evening", on: true },
];

export async function checkReminderLifecycle({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const details = [];
  const failures = [];
  const fail = (m) => failures.push(m);

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    const bundle = await page.evaluate(async () => await (await fetch("cards.json")).json());
    const defaults = bundle.defaultRoutine;
    const named = defaults
      .map((id) => bundle.cards.find((c) => c.id === id))
      .filter((c) => c?.name);
    if (named.length < 2) throw new Error("默认清单里找不到两张有名卡的卡，无法测调顺序");
    const [a, b] = named;
    const baseReminders = [
      ...CARD_REMINDER_BASES,
      { id: `card:${a.id}`, cardId: a.id, label: a.name, mode: "daily", time: "09:00", on: true },
      { id: `card:${b.id}`, cardId: b.id, label: b.name, mode: "daily", time: "09:00", on: true },
    ];
    const seed = async (routine, reminders = CARD_REMINDER_BASES) => {
      await writeSettings(page, {
        myRoutine: routine,
        tags: ["age:adult"],
        firstRunPending: false,
        reminders,
        cadence: {},
      });
      await page.reload({ waitUntil: "load" });
      await waitForCards(page);
      await gotoTab(page, "今天");
    };

    // 调顺序：有提醒先问；取消 / 只移卡 / 一起删
    await seed(defaults, baseReminders);
    await page.getByRole("button", { name: "调顺序" }).click();
    await page.locator(".lg-sort").waitFor({ timeout: 10000 });
    let row = page.locator(".lg-sortlist li").filter({ hasText: a.name }).first();
    await row.getByRole("button", { name: /移出日常/ }).click();
    let ask = row.locator(".lg-sort-ask");
    await ask.waitFor({ timeout: 5000 });
    if (!/这张卡有提醒/.test(await ask.innerText())) fail("调顺序移出时没有显示提醒询问");
    await ask.getByRole("button", { name: "取消" }).click();
    let s = await readSettings(page, ["myRoutine", "reminders"]);
    if (!s.myRoutine.includes(a.id) || !s.reminders.some((r) => r.cardId === a.id)) {
      fail("调顺序取消后卡片或提醒被改动");
    }
    row = page.locator(".lg-sortlist li").filter({ hasText: a.name }).first();
    await row.getByRole("button", { name: /移出日常/ }).click();
    await row.getByRole("button", { name: "只移卡" }).click();
    await page.waitForTimeout(150);
    s = await readSettings(page, ["myRoutine", "reminders"]);
    if (s.myRoutine.includes(a.id) || !s.reminders.some((r) => r.cardId === a.id)) {
      fail("只移卡后：卡应移出、提醒应保留");
    }
    row = page.locator(".lg-sortlist li").filter({ hasText: b.name }).first();
    await row.getByRole("button", { name: /移出日常/ }).click();
    await row.getByRole("button", { name: "一起删" }).click();
    await page.waitForTimeout(150);
    s = await readSettings(page, ["reminders"]);
    if (s.reminders.some((r) => r.cardId === b.id)) fail("一起删后提醒仍在");
    details.push("调顺序：取消 / 只移卡 / 一起删三条分支正确");

    // 放回默认：确认文案与提示条都要说明提醒会被删
    const extra = bundle.cards.find(
      (c) => c.articleKind !== "condition" && !defaults.includes(c.id) && c.name,
    );
    if (!extra) throw new Error("找不到默认清单外的卡，无法测放回默认");
    const extraReminders = [
      ...CARD_REMINDER_BASES,
      { id: `card:${extra.id}`, cardId: extra.id, label: extra.name, mode: "daily", time: "09:00", on: true },
    ];
    await seed([...defaults, extra.id], extraReminders);
    let msg = "";
    page.once("dialog", async (d) => {
      msg = d.message();
      await d.accept();
    });
    await page.getByRole("button", { name: "放回默认" }).click();
    await page.waitForTimeout(300);
    if (!/有提醒/.test(msg)) fail(`放回默认确认没提提醒：${msg}`);
    s = await readSettings(page, ["myRoutine", "reminders"]);
    if (s.myRoutine.includes(extra.id)) fail("放回默认后额外卡还在");
    if (s.reminders.some((r) => r.cardId === extra.id)) fail("放回默认后额外卡的提醒还在");
    const flash = await page.locator(".lg-flash").innerText().catch(() => "");
    if (!/提醒也删了|提醒/.test(flash)) fail(`放回默认提示条没提提醒：${flash}`);
    details.push("放回默认：确认文案、提示条、提醒清理都正确");

    // 周期撤销：只降级完成标记，不删历史事件
    const weekly = bundle.cards.find(
      (c) => c.articleKind !== "condition" && /每周/.test(c.remind?.text ?? ""),
    );
    if (!weekly) {
      fail("找不到周卡，无法测周期撤销");
    } else {
      const dates = await page.evaluate(() => {
        const now = new Date();
        // 与 App 的 04:00 日界线一致：凌晨仍算前一天所在周
        const logical = new Date(now);
        if (now.getHours() < 4) logical.setDate(logical.getDate() - 1);
        const iso = (d) =>
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const today = iso(logical);
        const monday = new Date(logical);
        monday.setDate(logical.getDate() - ((logical.getDay() + 6) % 7));
        const week = [];
        for (let i = 0; i < 7; i++) {
          const d = new Date(monday);
          d.setDate(monday.getDate() + i);
          const date = iso(d);
          // 测试不要在“今天”留旧事件：撤回后印章应为空，才能测重新盖章
          if (date !== today) week.push(date);
        }
        return week.slice(0, 2);
      });
      const events = dates.map((date, i) => ({
        date,
        cardId: weekly.id,
        variant: "normal",
        eventId: crypto.randomUUID(),
        ts: Date.now() + i,
      }));
      await seed([...defaults, weekly.id], CARD_REMINDER_BASES);
      // seed 会 reload；写入事件要在 reload 之后做，否则工作区被替换
      await writeEvents(page, events);
      await page.reload({ waitUntil: "load" });
      await waitForCards(page);
      await gotoTab(page, "今天");
      const doneButton = page
        .locator(".lg-perioddone button")
        .filter({ hasText: weekly.name ?? weekly.id })
        .first();
      await doneButton.waitFor({ timeout: 10000 });
      await doneButton.click();
      await page.waitForTimeout(200);
      const after = await readEvents(page);
      if (after.length !== 2) fail(`周期撤销后事件数变了：${after.length}（应保留 2 条的）`);
      if (!after.some((e) => e.periodDone === false)) {
        fail("周期撤销没有把完成标记降级为 false");
      }
      if (after.some((e) => e.periodDone === true)) {
        fail("周期撤销后还留着完成标记");
      }
      if (!after.some((e) => e.periodDone === false && e.periodCadence === "weekly")) {
        fail("周期撤销没有记下当时的每周频率");
      }
      if (await page.locator(".lg-perioddone").count()) fail("周期撤销后「本周期已完成」还在");

      // 再盖一次：新盖章要写入 periodDone: true；再撤销仍不能删历史
      // 默认清单 40 张后，这一屏有 30 多张、前 12 张才铺着 ——
      // 那张周卡可能在收起来的那部分里，点不到（实测踩过）。
      await expandLog(page);
      const weekCard = page
        .locator("article.lg-card")
        .filter({ hasText: weekly.name ?? weekly.id })
        .first();
      await weekCard.getByRole("button", { name: "标记完成" }).click();
      await page.waitForTimeout(200);
      const restamped = await readEvents(page);
      if (!restamped.some((e) => e.periodDone === true)) {
        fail("周期卡新盖章没有写入 periodDone:true");
      }
      if (!restamped.some((e) => e.periodDone === true && e.periodCadence === "weekly")) {
        fail("周期卡新盖章没有写入 periodCadence:weekly");
      }
      const again = page.locator(".lg-perioddone button").filter({ hasText: weekly.name ?? weekly.id }).first();
      await again.waitFor({ timeout: 5000 });
      await again.click();
      await page.waitForTimeout(200);
      const secondUndo = await readEvents(page);
      if (secondUndo.length !== 3 || secondUndo.some((e) => e.periodDone === true)) {
        fail("周期卡第二次撤销又删了事件或没降级标记");
      }
      if (!secondUndo.some((e) => e.periodDone === false)) {
        fail("周期卡第二次撤销没有留下 false 标记");
      }
      details.push("周期撤销：历史事件保留，完成标记降级，卡片回到今天（新盖章再撤销也保留 3 条）");
    }

    // 实测混有食谱的文章：批量加入只收习惯，撤销只退回这一次的加入。
    const byPath = new Map();
    for (const c of bundle.cards) {
      const p = String(c.articlePath ?? "").replace(/^the-savvy-life-manual\//, "");
      if (!p) continue;
      if (!byPath.has(p)) byPath.set(p, []);
      byPath.get(p).push(c);
    }
    const canAdd = (c) => !c.recipe && c.articleKind !== "condition" && !defaults.includes(c.id);
    const top = [...byPath.entries()].find(([, cards]) =>
      cards.some((c) => c.recipe) && cards.filter(canAdd).length >= 2,
    );
    const topArticle = bundle.articles.find((a) => a.path === top?.[0]);
    const newIds = top?.[1].filter(canAdd).map((c) => c.id) ?? [];
    if (!top || !topArticle) {
      fail("找不到同时含食谱和至少两张新习惯的文章");
    } else {
      await seed(defaults, CARD_REMINDER_BASES);
      const before = await readSettings(page, ["myRoutine"]);
      await gotoTab(page, "手册");
      const search = page.locator('input[type="search"]');
      await search.fill(topArticle.title);
      const art = page.locator(".lg-art").filter({ hasText: topArticle.title }).first();
      await art.waitFor({ timeout: 15000 });
      await art.click();
      const recipes = page.getByRole("region", { name: "烹饪参考" });
      await recipes.waitFor();
      if (await recipes.getByRole("button", { name: "放进日常" }).count()) {
        fail("食谱仍显示放进日常入口");
      }
      const bulk = page.getByRole("button", { name: new RegExp(`把这一篇的 ${newIds.length} 个动作一起放进日常`) });
      await bulk.waitFor({ timeout: 15000 });
      await bulk.click();
      const note = page.locator("p[role=status]").filter({ hasText: "一起放进日常" }).first();
      await note.waitFor({ timeout: 5000 });
      await page.waitForTimeout(250); // setSetting 是异步的，别在写库前读
      const afterBulk = await readSettings(page, ["myRoutine"]);
      if (afterBulk.myRoutine.length !== before.myRoutine.length + newIds.length ||
          !newIds.every((id) => afterBulk.myRoutine.includes(id))) {
        fail("批量加入的清单与实际可加入的习惯不符");
      }
      await note.getByRole("button", { name: "撤销" }).click();
      await page.waitForTimeout(250);
      const afterUndo = await readSettings(page, ["myRoutine"]);
      if (afterUndo.myRoutine.length !== before.myRoutine.length) {
        fail("批量撤销后日常数量没有回到原值");
      }
      details.push(`批量加入撤销：${newIds.length} 张加入后撤销回到原数量`);
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return {
    id: "reminder-lifecycle",
    title: "移出/放回默认/周期撤销/批量撤销的提醒生命周期",
    details,
    failures,
  };
}

/* ------------------------------------------------------------------ */
/* 5b. 今天不做：只跳过当天，不改日常；可撤销，次日自动回来              */
/* ------------------------------------------------------------------ */

export async function checkSkipToday({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const details = [];
  const failures = [];
  const fail = (m) => failures.push(m);

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    const bundle = await page.evaluate(async () => await (await fetch("cards.json")).json());

    await writeSettings(page, {
      myRoutine: bundle.defaultRoutine,
      tags: ["age:adult"],
      firstRunPending: false,
      reminders: CARD_REMINDER_BASES,
      cadence: {},
      skipToday: {},
    });
    await page.reload({ waitUntil: "load" });
    await waitForCards(page);
    await gotoTab(page, "今天");

    const article = page.getByRole("article").first();
    await article.waitFor({ timeout: 10000 });
    const name = normalize(await article.locator(".lg-name").innerText());
    await expandCard(article);
    await article
      .locator(".lg-guide-nav")
      .getByRole("button", { name: "今天不做", exact: true })
      .click();
    await page.waitForTimeout(300);

    if ((await page.getByRole("article").filter({ hasText: name }).count()) !== 0) {
      fail(`点「今天不做」后「${name}」还在今天清单里`);
    }
    const s1 = await readSettings(page, ["skipToday", "myRoutine"]);
    const cardId = Object.keys(s1.skipToday ?? {})[0];
    if (!cardId) fail("「今天不做」没有写入 skipToday");
    if (!s1.myRoutine.includes(cardId)) fail("「今天不做」不该改动 myRoutine");
    const undo = page
      .locator(".lg-skipped .lg-skipitem")
      .filter({ hasText: name })
      .getByRole("button", { name: "撤销", exact: true });
    if ((await undo.count()) !== 1) fail("没有出现「今天不做」的撤销入口");
    details.push(`「${name}」今天不做：从清单消失，日常未动`);

    await undo.click();
    await page.waitForTimeout(300);
    if ((await page.getByRole("article").filter({ hasText: name }).count()) < 1) {
      fail("撤销后卡没有回到今天");
    }
    const s2 = await readSettings(page, ["skipToday"]);
    if (Object.keys(s2.skipToday ?? {}).length) fail("撤销后 skipToday 没有清空");
    details.push("撤销后回到今天");

    // 模拟「昨天跳过」：日期对不上，今天必须自然回来
    await writeSettings(page, { skipToday: { [cardId]: "2000-01-01" } });
    await page.reload({ waitUntil: "load" });
    await waitForCards(page);
    await gotoTab(page, "今天");
    if ((await page.getByRole("article").filter({ hasText: name }).count()) < 1) {
      fail("昨天的跳过记录把今天的卡藏掉了");
    }
    details.push("跨天后旧跳过记录不生效");

    // 永久移出：从日常消失，并清掉这张卡的跳过记录
    const back = page.getByRole("article").filter({ hasText: name }).first();
    await expandCard(back);
    await page
      .locator(".lg-rowfoot")
      .getByRole("button", { name: "移出日常", exact: true })
      .click();
    await page.waitForTimeout(300);
    const s3 = await readSettings(page, ["skipToday", "myRoutine"]);
    if (s3.myRoutine.includes(cardId)) fail("「移出日常」后卡还在 myRoutine 里");
    if (cardId in (s3.skipToday ?? {})) fail("「移出日常」后 skipToday 里还留着旧记录");
    details.push("永久移出会清掉跳过记录");
  } catch (err) {
    failures.push(String(err?.message ?? err).split("\n")[0]);
  } finally {
    await context.close();
  }

  return {
    id: "skip-today",
    title: "今天不做只跳过当天，可撤销，移出日常才是永久",
    details,
    failures,
  };
}

export async function checkPausedRoutine({ browser, baseURL }) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const details = [];
  const failures = [];
  try {
    const id = "sweat-heat-adaptation-plan";
    const rule = { id: "card:" + id, cardId: id, label: "温浴", mode: "daily", time: "09:00", on: true };
    await page.addInitScript(() => {
      window.lifeGuide = { isDesktop: true, setReminders: (rows) => { window.scheduledCards = rows.map((r) => r.cardId); } };
    });
    await page.goto(baseURL + "/");
    await waitForCards(page);
    await writeSettings(page, { myRoutine: [id], mode: "sick", tags: ["age:adult"],
      firstRunPending: false, reminders: [rule] });
    await page.addInitScript(() => {
      if (sessionStorage.getItem("testedConditionRead")) return;
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function (key) {
        const request = get.call(this, key);
        if (this.name === "settings" && key === "tags" && this.transaction.mode === "readonly") {
          sessionStorage.setItem("testedConditionRead", "1");
          IDBObjectStore.prototype.get = get;
          this.transaction.abort();
        }
        return request;
      };
    });
    await page.reload();
    await page.getByText("没能读取本机的模式和个人情况。", { exact: true }).waitFor();
    if (await page.evaluate(() => window.scheduledCards !== undefined)) throw new Error("条件读取失败时仍提交了提醒排程");
    await page.getByRole("button", { name: "重试", exact: true }).click();
    const card = page.locator(`article[data-card-unit="${id}"]`);
    await card.waitFor();
    await page.waitForFunction(() => window.scheduledCards?.length === 0);
    if (!await card.locator(".lg-seal").isDisabled()) throw new Error("生病版暂停的卡仍能盖章");
    await expandCard(card);
    if (await card.locator(".lg-guide-timing, .lg-step-section").count()) throw new Error("暂停卡仍显示计时或做法");
    await page.getByRole("button", { name: "只看未完成（剩 0）" }).click();
    await page.getByRole("heading", { name: /没有待做动作/ }).waitFor();
    details.push("手机宽度下，暂停的卡不能盖章、不会计入剩余，展开后也不会引导计时。");
    await gotoTab(page, "设置");
    await page.getByText("当前模式已暂停", { exact: true }).waitFor();
    await page.getByRole("group", { name: "模式", exact: true }).getByRole("button", { name: "正常", exact: true }).click();
    await page.locator(".lg-remcard").getByText("每天 09:00", { exact: true }).waitFor();
    await page.waitForFunction((cardId) => window.scheduledCards?.includes(cardId), id);
    await gotoTab(page, "今天");
    await page.getByRole("button", { name: "只看未完成（剩 1）" }).waitFor();
    if (!await card.locator(".lg-seal").isEnabled()) throw new Error("恢复正常后仍不能盖章");
    details.push("在设置切回正常，原提醒恢复，今天的待做数与盖章状态同步更新。");
    await setRoutine(page, ["heel-raise"]);
    const ageCard = page.locator('article[data-card-unit="heel-raise"]');
    await expandCard(ageCard);
    await ageCard.getByRole("button", { name: "开始正计时" }).waitFor();
    if (await ageCard.getByRole("button", { name: "开始倒计时" }).count()) throw new Error("成人分组仍用了踮脚的倒计时");
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) throw new Error("窄屏卡片横向溢出");
    details.push("成人分组打开后是正计时，390 像素宽度下卡片无横向溢出。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return { id: "paused-routine", title: "生病模式暂停动作与提醒，切回后恢复", details, failures };
}

/* ------------------------------------------------------------------ */
/* 6. 导航：点哪个键，就得去那个地方                                    */
/* ------------------------------------------------------------------ */

/**
 * 这条盯的是「点导航的「手册」到哪」。
 *
 * 出过这样的事：手册页记着上次打开的那一篇，于是点导航的「手册」，
 * 用户被丢进一篇（多半是三天前读的）文章，而不是手册的列表 ——
 * 标签写「手册」，去的地方却是某一篇。打开某篇有两条明明白白的路：
 * 列表里点它，或卡片里的「出自〈那一篇〉」。
 */
export async function checkNavigation({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const details = [];
  const failures = [];

  const where = async () =>
    await page.evaluate(() => ({
      isArticle: !!document.querySelector(".lg-read"),
      isList: !!document.querySelector(".lg-art"),
    }));

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);

    await page.getByRole("button", { name: "搜索手册", exact: true }).click();
    const search = page.getByRole("searchbox", { name: "搜索手册" });
    await page.waitForFunction(() => document.activeElement?.matches('input[type="search"]'));
    await page.keyboard.insertText("晨光");
    await page.getByRole("button", { name: /2500 Lux/ }).first().waitFor();
    if (await search.inputValue() !== "晨光") throw new Error("快捷搜索没有接收键盘输入");
    await page.getByRole("button", { name: "清空搜索", exact: true }).click();
    if (await search.inputValue()) throw new Error("清空搜索后仍有关键词");
    details.push("从今天页直接搜索手册，输入和清空关键词。");

    await page.setViewportSize({ width: 390, height: 844 });
    await gotoTab(page, "今天");
    await waitForCards(page);
    await page.getByRole("group", { name: "时段", exact: true }).getByRole("button", { name: /早晨/ }).click();
    await page.getByRole("heading", { name: "早晨清单" }).waitFor();
    const fifthTitle = page.locator(".lg-log .lg-name").nth(4);
    const nav = page.getByRole("navigation", { name: "主导航" });
    const titleBox = await fifthTitle.boundingBox();
    const navBox = await nav.boundingBox();
    if (!titleBox || !navBox || titleBox.y + titleBox.height > navBox.y) {
      throw new Error("手机首屏看不到早晨清单的前五个动作名");
    }
    details.push("手机首屏在底部导航上方显示至少五个动作名。");

    await page.setViewportSize({ width: 320, height: 640 });
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) {
      throw new Error("窄屏今天页横向溢出");
    }
    const firstCard = page.getByRole("article").first();
    const summary = firstCard.locator(".lg-name-btn");
    await summary.click();
    await firstCard.getByRole("heading", { name: /怎么做/ }).waitFor();
    const firstStep = firstCard.locator(".lg-steps li").first();
    const stepBox = await firstStep.boundingBox();
    const bottomNav = await nav.boundingBox();
    if (!stepBox || !bottomNav || stepBox.y < 0 || stepBox.y + stepBox.height > bottomNav.y) {
      throw new Error("展开晨光卡后，第一步没有完整进入窄屏视野");
    }
    const notes = firstCard.locator(".lg-guide-notes");
    const dose = notes.locator(".lg-dose-item").first();
    if (await dose.isVisible()) throw new Error("完整剂量表默认占用了步骤的空间");
    await notes.getByText("用量与说明", { exact: true }).click();
    await dose.waitFor();
    const original = notes.locator(".lg-source-steps li").first();
    if (await original.isVisible()) throw new Error("步骤原文默认应当收起");
    await notes.getByText("查看步骤原文", { exact: true }).click();
    await original.waitFor();
    await notes.locator(":scope > summary").click();
    await dose.waitFor({ state: "hidden" });
    await summary.click();
    const stamp = firstCard.getByRole("button", { name: "标记完成" });
    await stamp.waitFor();
    const box = await stamp.boundingBox();
    if (!box || box.y < 0 || box.y + box.height > 640 || box.width < 44 || box.height < 44) {
      throw new Error("窄屏首个完成按钮不可见或触控区域过小");
    }
    if ((await stamp.innerText()).trim()) throw new Error("未完成按钮应显示空框");
    await stamp.click();
    const undo = firstCard.getByRole("button", { name: /取消完成/ });
    await undo.locator("svg").waitFor();
    if ((await undo.innerText()).trim()) throw new Error("已完成的方框内只应显示对勾");
    await undo.click();
    await stamp.waitFor();
    const wash = page.locator('article[data-card-unit="face-wash"]').first();
    await wash.locator(".lg-name-btn").click();
    const actions = await wash.locator(".lg-steps li").allTextContents();
    const order = ["洗净双手", "起泡", "额头", "冲洗", "吸干", "保湿"];
    if (actions.length !== order.length || order.some((part, i) => !actions[i].includes(part))) {
      throw new Error("洗脸步骤没有按准备、清洗、保湿的顺序完整显示");
    }
    await wash.locator(".lg-name-btn").click();
    details.push("320 像素宽度下可查看操作短句、原步骤和剂量，标记完成并撤销，洗脸先准备再清洗和保湿。");

    await gotoTab(page, "手册");
    await page.locator(".lg-art").first().waitFor({ timeout: 10000 });
    let w = await where();
    if (!w.isList) {
      failures.push("点导航的「手册」没有到手册列表");
    } else {
      details.push("点「手册」到手册列表");
    }

    const firstArticle = page.locator(".lg-art").first();
    const articleTitle = await firstArticle.locator(".lg-art-t").innerText();
    await firstArticle.press("Enter");
    await page.locator(".lg-read .lg-md").first().waitFor({ state: "attached" });
    await page.waitForFunction((title) => {
      const heading = document.querySelector(".lg-read h1");
      return document.activeElement === heading && document.title === `${title} · 生活指南`;
    }, articleTitle);
    w = await where();
    if (!w.isArticle) {
      failures.push("点了文章，进去的不是文章");
    } else {
      details.push("用键盘打开文章后聚焦篇名，并更新标签标题。");
    }

    await page.getByRole("button", { name: "回到手册列表" }).press("Enter");
    await page.waitForFunction(() => document.activeElement === document.querySelector(".lg-art") &&
      document.title === "手册 · 生活指南");
    details.push("返回列表后，焦点回到打开文章的按钮。");
    await firstArticle.click();

    // 从今天页再点「手册」：该回列表，不是回到上次那篇
    await gotoTab(page, "今天");
    await waitForCards(page);
    await gotoTab(page, "手册");
    await page.waitForTimeout(400);
    w = await where();
    if (!w.isList) {
      failures.push("从今天再点「手册」，没有回到手册列表（还是上次那篇？）");
    } else {
      details.push("从今天再点「手册」，回到手册列表");
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return { id: "navigation", title: "点导航就到该去的地方", details, failures };
}

/* ------------------------------------------------------------------ */
/* 9. 展开的卡：点别处就收起，标记完成也收起                                */
/* ------------------------------------------------------------------ */

/**
 * 这条盯的是「收起」的三条路：
 *   1. 点卡外面的空白 → 收起
 *   2. 点那颗印 → 盖上印，同时收起
 *   3. 点卡里的别处（剂量表、步骤图）→ **不能**收起
 *
 * 第 3 条是最容易写错的一条：把「点卡外」写成「点了就收」，
 * 那在卡里点剂量、点步骤图都会把卡收起来 —— 正在读步骤，
 * 一点字卡就没了。这条把三件事钉在一起。
 */
export async function checkCardCollapse({ browser, baseURL }) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const details = [];
  const failures = [];

  /** 这张卡现在是展开的还是收起的？ */
  const isOpen = async (card) =>
    await card.evaluate((el) => !!el.querySelector(".lg-guide"));

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    await seedToday(page);

    const card = page.getByRole("article").first();

    // 1. 展开
    await expandCard(card);
    if (!(await isOpen(card))) {
      failures.push("点了卡名，展开态没出来（.lg-guide 不在）");
    } else {
      details.push("卡展开着");
    }

    // 2. 点卡里面的别处 → 不该收起
    const dose = card.locator(".lg-dose-item").first();
    if ((await dose.count()) > 0) {
      await card.locator(".lg-guide-notes > summary").click();
      await dose.click();
      await page.waitForTimeout(250);
      if (!(await isOpen(card))) {
        failures.push("点了卡里的剂量表，卡被收起来了 —— 卡内的操作不该收起自己");
      } else {
        details.push("点卡里的剂量表，卡没有收起");
      }
    }

    // 3. 点卡外面 → 该收起
    // 点页面顶上的导航（「今天」那颗键）—— 那是确定在卡外面、又不会改数据的地方。
    await page.getByRole("button", { name: "今天", exact: true }).click();
    await page.waitForTimeout(300);
    if (await isOpen(card)) {
      failures.push("点了卡外面（导航键），卡没收起来");
    } else {
      details.push("点卡外面，卡收起来了");
    }

    // 4. 再展开 → 点那颗印 → 盖上印 + 收起
    await expandCard(card);
    if (!(await isOpen(card))) {
      failures.push("第二次点卡名，没展开（第一条就断了，后面的没法验）");
    } else {
      const seal = card.getByRole("button", { name: /标记完成|取消完成/ }).first();
      if ((await seal.count()) === 0) {
        failures.push("卡上没有那颗印 —— 没法验「盖章也收起」");
      } else {
        await seal.click();
        await page.waitForTimeout(350);
        const stamped = await card
          .getByRole("button", { name: /标记完成|取消完成/ })
          .count();
        if (stamped === 0) {
          failures.push("点了印，那颗印不见了（印没了 = 这条卡是只读的）");
        }
        if (await isOpen(card)) {
          failures.push("点了印，卡没收起来 —— 盖完印就该收起");
        } else {
          details.push("点那颗印：盖上印 + 收起");
        }
      }
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return { id: "card-collapse", title: "展开的卡：点别处收起，标记完成也收起", details, failures };
}

/* ------------------------------------------------------------------ */
/* 7. 计时器：数得对、形态对                                          */
/* ------------------------------------------------------------------ */

/**
 * 这条盯的是计时器本身：**读数真的在走**，形态也对。
 *
 * 单元测试（app/test/domain/timer.test.ts）验的是纯逻辑；
 * 这条在真浏览器里验的是「组件真的接上了、tick 真的在跑」——
 * 那两件事只有真浏览器里才验得到（组件渲染测试不跑定时器）。
 *
 * **用哪三张卡**：写死的三个 id（内容层定的）：
 *   · `bath-temperature-duration` —— 原文给了 600 秒 → 倒计时
 *   · `brush-teeth` —— 时长未知 → 正计时
 *   · `eyelid-clean` —— 原文给了 10 秒 → 用来验「到点」
 *
 * 固定走早晨清单，睑缘清洗只在早晚显示。
 */
export async function checkTimer({ browser, baseURL }) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 900 } });
  const page = await context.newPage();
  const details = [];
  const failures = [];

  /** 读出屏上那个读数（秒数）。 */
  const readTick = async (card) =>
    normalize(await card.locator(".lg-timer-num").first().innerText());

  const toSec = (s) => {
    const p = s.split(":").map(Number);
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
  };

  try {
    await page.goto(baseURL + "/?slot=morning", { waitUntil: "load" });
    await waitForCards(page);
    await seedToday(page);

    // 把清单换成写死的那几张：默认清单里哪几张在「现在这个时段」会变
    //（早/日/晚各不同，跑验收的时间不同看到的也不同）。
    //
    // **三张一起换**：setRoutine 是覆盖式的，中途再换会把前面那张换掉。
    await setRoutine(page, ["bath-temperature-duration", "brush-teeth", "eyelid-clean"]);
    await gotoTab(page, "今天");
    await page.waitForTimeout(400);

    /** 按卡 id 找到那张卡（id 是内容层定的，不随文案改名而变）。 */
    const cardById = async (id) => {
      const card = page.locator(`article.lg-card[data-card-unit="${id}"]`).first();
      if ((await card.count()) === 0) return null;
      await expandCard(card);
      await page.waitForTimeout(150);
      return card;
    };

    // 1. 倒计时那张
    const countdown = await cardById("bath-temperature-duration");
    if (!countdown) {
      failures.push("今天页里找不到「泡澡水温和时长」那张卡 —— 清单没换成功，这条检查说明不了问题");
    } else {
      const before = await readTick(countdown);
      if (before !== "10:00") {
        failures.push(`倒计时起手是 ${before}（应是 10:00 —— 原文给的 600 秒）`);
      }
      await countdown.getByRole("button", { name: /开始倒计时|暂停计时/ }).first().click();
      await page.waitForTimeout(2200);
      const after = await readTick(countdown);
      const b = toSec(before);
      const a = toSec(after);
      if (!(a < b)) {
        failures.push(`点了开始，两秒后读数还是 ${after}（起手 ${before}）—— 没有在倒数`);
      } else if (b - a > 5) {
        failures.push(`两秒掉了 ${b - a} 秒（起手 ${before} → ${after}）—— 掉得太快，读数不对`);
      } else {
        details.push(`倒计时在走：${before} → ${after}（两秒）`);
      }

      // 暂停：读数停住
      await countdown.getByRole("button", { name: "暂停计时" }).first().click();
      const paused = await readTick(countdown);
      await page.waitForTimeout(1500);
      const stillPaused = await readTick(countdown);
      if (paused !== stillPaused) {
        failures.push(`暂停后读数还在走（${paused} → ${stillPaused}）`);
      } else {
        details.push(`暂停后读数停住：${stillPaused}`);
      }

      // 重置：回到起始值
      await countdown.getByRole("button", { name: "重置计时" }).first().click();
      await page.waitForTimeout(300);
      const reset = await readTick(countdown);
      if (reset !== before) {
        failures.push(`重置后是 ${reset}（应是起手的 ${before}）`);
      } else {
        details.push(`重置回到 ${reset}`);
      }
    }

    // 3. 到点：读数停在 00:00，不跳回起始值
    //
    // 用「睑缘清洗」那张 —— 原文给的 10 秒，等一会儿就真到点了。
    const short = page.locator('article.lg-card[data-card-unit="eyelid-clean"]').first();
    if ((await short.count()) === 0) {
      details.push("（没找到 10 秒那张卡，跳过「到点」这一段）");
    } else {
      await expandCard(short);
      await page.waitForTimeout(150);
      await short.getByRole("button", { name: /开始倒计时|暂停计时/ }).first().click();
      // 10 秒的倒计时：等它真的走到头
      await page.waitForTimeout(11_500);
      const atEnd = await readTick(short);
      if (atEnd !== "00:00") {
        failures.push(`到点后读数是 ${atEnd}（应是 00:00 —— 不能跳回起始值，那像是重置了）`);
      } else {
        details.push("到点后读数停在 00:00");
      }
      // 再点一次：应该重新计时（不是立刻又判一次到点）
      await short.getByRole("button", { name: /开始倒计时|暂停计时/ }).first().click();
      await page.waitForTimeout(400);
      const restarted = await readTick(short);
      if (restarted === "00:00") {
        failures.push("到点后再点开始，读数还是 00:00 —— 应该重新计时");
      } else {
        details.push(`到点后再点开始，重新计时：${restarted}`);
      }
    }

    // 2. 正计时那张（时长未知的那张）
    const countup = await cardById("brush-teeth");
    if (!countup) {
      failures.push("今天页里找不到「刷牙」那张卡 —— 清单没换成功，这条检查说明不了问题");
    } else {
      const before = await readTick(countup);
      if (before !== "00:00") {
        failures.push(`正计时起手是 ${before}（应是 00:00）`);
      }
      await countup.getByRole("button", { name: "开始正计时" }).first().click();
      await page.waitForTimeout(2200);
      const after = await readTick(countup);
      if (after === "00:00") {
        failures.push("正计时点了开始，两秒后还是 00:00 —— 没有在往上数");
      } else {
        details.push(`正计时在走：${before} → ${after}（两秒）`);
      }
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return { id: "timer", title: "计时器：形态对、读数在走、暂停与重置", details, failures };
}

/* ------------------------------------------------------------------ */
/* 7. 分步计时：按步走，归零跳下一步                                    */
/* ------------------------------------------------------------------ */

/**
 * 这条盯的是**分步计时**：一张卡的每一步自己带时长时，计时器按步走 ——
 * 这一步归零就跳下一步，自动接着数。
 *
 * **为什么单开一条**：卡级那个计时器是**整张卡的总时长**，
 * 而「每个动作 30 秒」说的是**每一步**。两者不是一回事：
 * 血管拉伸那张卡的总时长是 7 分钟（两足各 2 回 + 组间休息），
 * 每个动作本身只保持 30 秒 —— 只看总数，30 秒一组的节奏就丢了。
 *
 * 使用早晨清单里的 `vascular-stretch`，5 个动作各 30 秒。
 */
export async function checkStepTimer({ browser, baseURL }) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 900 } });
  const page = await context.newPage();
  const details = [];
  const failures = [];

  /** 读出分步计时器的读数。 */
  const readStep = async (card) =>
    normalize(await card.locator(".lg-steptimer-num").first().innerText());

  try {
    await page.goto(baseURL + "/?slot=morning", { waitUntil: "load" });
    await waitForCards(page);
    await seedToday(page);
    await setRoutine(page, ["vascular-stretch"]);
    await gotoTab(page, "今天");
    await page.waitForTimeout(400);

    const card = page.locator('article.lg-card[data-card-unit="vascular-stretch"]').first();
    if ((await card.count()) === 0) {
      failures.push("今天页里找不到「做血管拉伸改善硬化」那张卡 —— 清单没换成功，这条检查说明不了问题");
    } else {
      await expandCard(card);
      await page.waitForTimeout(200);

      const timer = card.locator(".lg-steptimer").first();
      if ((await timer.count()) === 0) {
        failures.push("卡上没有分步计时器");
      } else {
        // 起手：第一步的 30 秒（不是整张卡的 7 分钟）
        const before = await readStep(card);
        if (before !== "00:30") {
          failures.push(`分步计时起手是 ${before}（应是 00:30 —— 这一步 30 秒）`);
        }
        // 总步数只数带时长的那几步：5 个动作（休息那一步不参与）
        const meta = await card.locator(".lg-steptimer-at").first().innerText();
        if (!/第\s*1\s*\/\s*5\s*步/.test(meta)) {
          failures.push(`分步计时显示「${meta}」（应是 第 1 / 5 步）`);
        } else {
          details.push(`起手 ${before}，${meta}`);
        }

        // 走一步：30 秒太久，用「看它有没有在倒数」代替 ——
        // 真等到归零要 30 秒，验收里等不起，但读数在变就说明在跑
        await card.getByRole("button", { name: "开始计时" }).first().click();
        await page.waitForTimeout(2200);
        const running = await readStep(card);
        const activeText = await card.locator('.lg-steps [aria-current="step"] .lg-step-select > span').first().innerText();
        if (await timer.locator(".lg-steptimer-what").innerText() !== activeText) {
          failures.push("开始分步计时后，计时器未显示当前步骤");
        }
        if (running === before) {
          failures.push(`点了开始，两秒后读数还是 ${running} —— 没有在倒数`);
        } else {
          details.push(`分步计时在走：${before} → ${running}（两秒）`);
        }

        // 暂停：读数停住
        await card.getByRole("button", { name: "暂停计时" }).first().click();
        const paused = await readStep(card);
        await page.waitForTimeout(1500);
        const stillPaused = await readStep(card);
        if (paused !== stillPaused) {
          failures.push(`暂停后读数还在走（${paused} → ${stillPaused}）`);
        } else {
          details.push(`暂停后读数停住：${stillPaused}`);
        }

        // 重置：回到第一步的起始值
        await card.getByRole("button", { name: "重置计时" }).first().click();
        await page.waitForTimeout(300);
        const reset = await readStep(card);
        if (reset !== "00:30") {
          failures.push(`重置后是 ${reset}（应是 00:30）`);
        } else {
          details.push(`重置回到 ${reset}`);
        }
      }
    }

    // 2. 归零自动跳下一步
    //
    // 用「足踝交叉」那张：两个 6 秒的步（保持、换边）——
    // 30 秒的血管拉伸等不起，6 秒等得起。
    await page.setViewportSize({ width: 390, height: 844 });
    await setRoutine(page, ["knee-ankle-cross"]);
    await gotoTab(page, "今天");
    await page.waitForTimeout(400);
    const cross = page.locator('article.lg-card[data-card-unit="knee-ankle-cross"]').first();
    if ((await cross.count()) === 0) {
      failures.push("今天页里找不到「足踝交叉」那张卡 —— 清单没换成功，这条检查说明不了问题");
    } else {
      await expandCard(cross);
      await page.waitForTimeout(200);
      const timer = cross.locator(".lg-steptimer").first();
      if ((await timer.count()) === 0) {
        failures.push("足踝交叉那张卡上没有分步计时器");
      } else {
        const startMeta = await cross.locator(".lg-steptimer-at").first().innerText();
        const startRead = await readStep(cross);
        await cross.getByRole("button", { name: "开始计时" }).first().click();
        // 等它走完第一步（6 秒）再等一步的余量
        await page.waitForTimeout(7000);
        const afterFirst = await readStep(cross);
        const afterMeta = await cross.locator(".lg-steptimer-at").first().innerText();
        if (afterMeta === startMeta) {
          failures.push(
            `第一步归零后没有跳下一步（还是「${afterMeta}」，读数 ${startRead} → ${afterFirst}）`,
          );
        } else {
          details.push(`第一步归零自动跳到下一步：${startMeta} → ${afterMeta}（读数 ${startRead} → ${afterFirst}）`);
        }
        const currentStep = cross.locator('.lg-steps li[aria-current="step"]');
        const marks = cross.locator(".lg-step-completed");
        const progress = timer.locator(".lg-steptimer-progress");
        const progressBar = timer.getByRole("progressbar", { name: "计时步骤完成进度" });
        const checkProgress = async (expected) => {
          const label = await progress.innerText();
          if (label !== `已完成 ${expected}/2 步`) failures.push(`完成进度显示不对：${label}（应完成 ${expected} 步）`);
          const { value, max } = await progressBar.evaluate((bar) => ({ value: bar.value, max: bar.max }));
          if (value !== expected || max !== 2) failures.push(`进度条显示 ${value}/${max}（应为 ${expected}/2）`);
        };
        const firstStepMark = cross.locator(".lg-steps li").filter({ hasText: "保持 6 秒" })
          .filter({ hasNotText: "换边" }).locator(".lg-step-completed");
        if ((await marks.count()) !== 1 || (await firstStepMark.count()) !== 1) {
          failures.push("第一步自然到点后，完成标记没有落在那一步");
        }
        await checkProgress(1);
        if ((await currentStep.count()) !== 1 || !(await currentStep.innerText()).startsWith("换边")) {
          failures.push("跳到下一步后，步骤列表没有高亮「换边」");
        } else {
          const stepBox = await currentStep.boundingBox();
          const timerBox = await timer.boundingBox();
          if (!stepBox || !timerBox || stepBox.y < timerBox.y + timerBox.height || stepBox.y >= 760) {
            failures.push("手机上没有把当前步骤滚到计时器下方");
          } else {
            details.push("手机上自动高亮「换边」并滚到计时器下方");
          }
        }
        // 走完最后一步：整组做完了
        await page.waitForTimeout(7000);
        const endMeta = await cross.locator(".lg-steptimer-at").first().innerText();
        if (!/做完了/.test(endMeta)) {
          failures.push(`最后一步做完后没有说「做完了」（当前：${endMeta}）`);
        } else {
          details.push(`整组做完了：${endMeta}`);
        }
        if (await currentStep.count()) failures.push("整组做完后仍有步骤高亮");
        if ((await marks.count()) !== 2) failures.push("两个步骤都自然到点后，完成标记数量不对");
        await checkProgress(2);
        const makeup = timer.getByRole("button", { name: /补做未完成/ });
        if (await makeup.count()) failures.push("全部完成后仍有补做按钮");

        const previous = timer.getByRole("button", { name: "上一步", exact: true });
        const next = timer.getByRole("button", { name: "下一步", exact: true });
        const redo = timer.getByRole("button", { name: "重做这一步", exact: true });
        await redo.click();
        await currentStep.filter({ hasText: "换边" }).waitFor({ timeout: 5000 });
        if ((await marks.count()) !== 1 || (await firstStepMark.count()) !== 1) {
          failures.push("重做最后一步应只清除最后一步的完成标记");
        }
        await checkProgress(1);
        if (!(await next.isDisabled()) || (await readStep(cross)) !== startRead) {
          failures.push("重做最后一步后，读数或「下一步」的边界不对");
        }
        await previous.click();
        await currentStep.filter({ hasText: "保持 6 秒" }).waitFor({ timeout: 5000 });
        if (!(await previous.isDisabled()) || (await timer.getAttribute("data-running")) !== "false") {
          failures.push("回到第一步后没有保持暂停，或仍可以再往前");
        }
        await redo.click();
        await firstStepMark.waitFor({ state: "detached", timeout: 5000 });
        await timer.getByRole("button", { name: "开始计时" }).click();
        await next.click();
        await currentStep.filter({ hasText: "换边" }).waitFor({ timeout: 5000 });
        if ((await timer.getAttribute("data-running")) !== "true") {
          failures.push("计时中手动切换后没有继续计时");
        }
        if (await marks.count()) failures.push("手动跳过计时步骤后出现了完成标记");
        await checkProgress(0);
        details.push("手机上手动上一步、下一步和重做均同步高亮");

        await timer.getByRole("button", { name: "暂停计时", exact: true }).click();
        const pick = cross.getByRole("button", { name: /保持 6 秒.*选此步/ });
        await pick.click();
        const picked = currentStep.filter({ hasText: "保持 6 秒" });
        await picked.waitFor({ timeout: 5000 });
        const pickedBox = await picked.boundingBox();
        const dockBox = await timer.boundingBox();
        if ((await timer.getAttribute("data-running")) !== "false" || (await readStep(cross)) !== startRead) {
          failures.push("暂停时点选步骤后，读数或暂停状态不对");
        }
        if (!pickedBox || !dockBox || pickedBox.y < dockBox.y + dockBox.height || pickedBox.y >= 760) {
          failures.push("手机上点选步骤后没有滚到计时器下方");
        }
        details.push("手机上从列表点选步骤后同步高亮、滚动，并保持暂停");

        await timer.getByRole("button", { name: "开始计时", exact: true }).click();
        await next.click();
        await makeup.waitFor({ timeout: 10000 });
        if (!(await makeup.innerText()).includes("还剩 1 步")) {
          failures.push("补做按钮没有显示正确的剩余步数");
        }
        await makeup.click();
        await picked.waitFor({ timeout: 5000 });
        await checkProgress(1);
        if ((await timer.getAttribute("data-running")) !== "false" || (await readStep(cross)) !== startRead) {
          failures.push("补做应定位第一项未完成步骤并等待手动开始");
        }
        details.push("部分完成时显示剩余步数，补做定位第一项未完成并等待开始");

        const completedChoice = cross.getByRole("button", { name: /换边.*已完成/ });
        if (!(await completedChoice.isDisabled()) || !(await next.isDisabled())) {
          failures.push("补做时仍可切到已完成的步骤");
        }
        await timer.getByRole("button", { name: "开始计时", exact: true }).click();
        await timer.getByText("这一组做完了").waitFor({ timeout: 9000 });
        await checkProgress(2);
        if ((await timer.getAttribute("data-running")) !== "false" || await makeup.count()) {
          failures.push("最后一项补完后应结束计时并隐藏补做按钮");
        }
        details.push("补做跳过已完成步骤，最后一项补完即结束");

        await timer.getByRole("button", { name: "重置计时", exact: true }).click();
        await timer.getByRole("button", { name: "开始计时", exact: true }).click();
        await next.click();
        await makeup.click({ timeout: 10000 });
        await picked.waitFor({ timeout: 5000 });
        await timer.getByRole("button", { name: "开始计时", exact: true }).click();
        await timer.getByRole("button", { name: "退出补做", exact: true }).click();
        await checkProgress(1);
        if ((await timer.getAttribute("data-running")) !== "false" || (await marks.count()) !== 1) {
          failures.push("退出补做后应暂停并保留完成标记");
        }
        await completedChoice.click();
        await currentStep.filter({ hasText: "换边" }).waitFor({ timeout: 5000 });
        await checkProgress(1);
        if ((await timer.getAttribute("data-running")) !== "false") {
          failures.push("退出后点选已完成步骤应保持暂停");
        }
        details.push("退出补做会暂停、保留进度，并恢复已完成步骤的点选");
      }
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }

  return { id: "step-timer", title: "分步计时：按步走、读数在走、暂停与重置", details, failures };
}

/* ------------------------------------------------------------------ */
/* 6. 导入备份：清单要跟着换                                            */
/* ------------------------------------------------------------------ */

/**
 * 这条盯的是「换设备」那条路：把旧设备的备份导进新设备。
 *
 * 清单这个 hook 挂在 App 层，不随页签重挂载 —— 导入之后它不知道库里的清单换了，
 * 界面还摆着导入前的那份；用户改一下（加一条自己的习惯、移出一张、调顺序），
 * 就用旧清单把刚导入的那份盖掉了，导入等于没做。
 */
export async function checkStartupSyncWaitsForReminders({ browser, baseURL }) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const details = [];
  const failures = [];
  const passphrase = "browser-startup-fixture";
  const relay = new URL("/fixture-startup-sync", baseURL).href;
  const { promise: cardsReady, resolve: releaseCards } = Promise.withResolvers();
  const { promise: cardsRequested, resolve: markCardsRequested } = Promise.withResolvers();
  try {
    await seedStartupSync(page, baseURL, relay, passphrase);
    await page.route("**/cards.json", async (route) => {
      markCardsRequested();
      await cardsReady;
      await route.continue();
    });
    let startedEarly = false;
    let cardsReleased = false;
    await page.route(`${relay}/blob/**`, async (route) => {
      if (!cardsReleased) startedEarly = true;
      if (route.request().method() === "GET") return route.fulfill({ status: 404 });
      return route.fulfill({ json: { ok: true, rev: 1 } });
    });
    const outgoing = page.waitForRequest((r) => r.method() === "PUT" && r.url().startsWith(relay));
    await page.reload({ waitUntil: "domcontentloaded" });
    await cardsRequested;
    await Promise.race([outgoing, page.waitForTimeout(1500)]);
    cardsReleased = true;
    releaseCards();

    await checkMigratedUpload(await outgoing, passphrase);
    if (startedEarly) throw new Error("首次自动同步抢在首屏准备完成前执行");
    details.push("拦住卡片加载时没有同步请求。放行后解密首次真实 PUT，载荷只有已迁移的有效提醒。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    releaseCards();
    await context.close();
  }
  return { id: "startup-sync-reminders", title: "首屏提醒准备完成后才自动同步", details, failures };
}

async function seedStartupSync(page, baseURL, relay, passphrase) {
  await page.goto(baseURL + "/");
  await page.locator(".lg-overview").first().waitFor();
  await writeSettings(page, {
    reminders: [null, {
      id: "card:fatigue-zusanli", cardId: "fatigue-zusanli", label: "旧卡提醒",
      mode: "daily", time: "09:00", on: true,
    }],
    syncPreferences: {
      enabled: true, kind: "http", passphrase,
      destinations: { http: { serverUrl: relay, token: "browser-startup-token" } },
    },
  });
}

async function uploadedReminders(request, passphrase) {
  const { iv, ciphertext } = request.postDataJSON();
  const { key } = await deriveSecret(passphrase);
  const payload = await decryptPayload(key, { v: 1, iv, ciphertext });
  validatePayload(payload);
  return payload.settings.find((row) => row.key === "reminders")?.value;
}

async function checkMigratedUpload(request, passphrase) {
  const reminders = await uploadedReminders(request, passphrase);
  if (reminders?.length !== 1 ||
      reminders[0]?.cardId !== "acupressure-by-symptom" || reminders[0]?.time !== "09:00") {
    throw new Error("首次上传未清理坏条目或迁移旧卡提醒");
  }
}

export async function checkStartupSyncRecovery({ browser, baseURL, migrationAbort = false }) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const details = [];
  const failures = [];
  const passphrase = "browser-startup-recovery-fixture";
  const relay = new URL("/fixture-startup-recovery", baseURL).href;
  const methods = [];
  const { promise: syncStarted, resolve: markSyncStarted } = Promise.withResolvers();
  try {
    await seedStartupSync(page, baseURL, relay, passphrase);
    await page.route(`${relay}/blob/**`, (route) => {
      methods.push(route.request().method());
      markSyncStarted();
      if (route.request().method() === "GET") return route.fulfill({ status: 404 });
      return route.fulfill({ json: { ok: true, rev: 1 } });
    });
    let contentAvailable = false;
    if (migrationAbort) {
      await page.clock.install();
      await page.addInitScript(() => {
        window.reminderMigrationAborts = 0;
        window.rejectReminderMigration = true;
        const get = IDBObjectStore.prototype.get;
        IDBObjectStore.prototype.get = function (key) {
          const request = get.call(this, key);
          if (window.rejectReminderMigration && this.name === "settings" &&
              key === "reminders" && this.transaction.mode === "readwrite") {
            window.reminderMigrationAborts++;
            this.transaction.abort();
          }
          return request;
        };
      });
    } else {
      await page.route("**/cards.json", (route) =>
        contentAvailable ? route.continue() : route.fulfill({ status: 503 }),
      );
    }
    await page.reload();
    if (migrationAbort) {
      await page.locator(".lg-overview").first().waitFor();
      // 旧实现会先发 GET。也让它走到定时重试，验证在原页面上确实无法恢复。
      await Promise.race([
        page.waitForFunction(() => window.reminderMigrationAborts >= 2),
        syncStarted,
      ]);
    } else {
      await page.getByText("内容没加载出来。", { exact: true }).waitFor();
    }
    // 留出同步 effect 和这轮失败处理的执行时间。
    await page.waitForTimeout(350);
    const startedEarly = methods.length > 0;
    const outgoing = page.waitForResponse((response) => response.request().method() === "PUT" &&
      response.url().startsWith(relay));
    if (migrationAbort) {
      await page.evaluate(() => { window.rejectReminderMigration = false; });
      await page.clock.fastForward(6 * 60 * 1000);
    } else {
      contentAvailable = true;
      await page.getByRole("button", { name: "重试", exact: true }).click();
    }
    await checkMigratedUpload((await outgoing).request(), passphrase);
    if (startedEarly || methods.join() !== "GET,PUT") {
      throw new Error("启动失败期间应暂停同步，恢复后应完成一轮读取和写入");
    }
    details.push(migrationAbort
      ? "启动迁移和首轮自动同步准备均中止，解除故障后定时重试完成迁移并上传，无需重载。"
      : "卡片返回 503 时同步暂停，点击重试后自动同步上传已清理和迁移的提醒。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return migrationAbort
    ? { id: "migration-timer-recovery", title: "迁移事务中止后定时同步恢复", details, failures }
    : { id: "startup-503-retry", title: "首屏 503 后点击重试可恢复自动同步", details, failures };
}

export async function checkStartupWithBadReminder({ browser, baseURL }) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  const details = [];
  const failures = [];
  try {
    await page.goto(baseURL + "/");
    await waitForCards(page);
    await page.evaluate(async () => {
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open("life-guide-v2");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        await new Promise((resolve, reject) => {
          const tx = db.transaction("settings", "readwrite");
          tx.oncomplete = resolve;
          tx.onabort = () => reject(tx.error);
          tx.objectStore("settings").put({
            key: "reminders", updatedAt: Date.now(),
            value: [null, {
              id: "card:fatigue-zusanli", cardId: "fatigue-zusanli", label: "旧卡提醒",
              mode: "daily", time: "09:00", on: true,
            }],
          });
        });
      } finally {
        db.close();
      }
    });
    await page.reload();
    await page.locator(".lg-overview").first().waitFor({ timeout: 10000 });
    const { reminders } = await readSettings(page, ["reminders"]);
    if (reminders?.length !== 1 || reminders[0]?.id !== "card:acupressure-by-symptom" ||
        reminders[0]?.cardId !== "acupressure-by-symptom" || reminders[0]?.time !== "09:00") {
      throw new Error("坏条目没有清理，或正常提醒在启动时未迁移到合并卡");
    }
    details.push("写入含空条目的提醒列表后重载，今天页正常打开，正常提醒保留原时刻并认领到合并卡。");

    await page.addInitScript(() => {
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function (key) {
        const request = get.call(this, key);
        if (this.name === "settings" && key === "reminders" && this.transaction.mode === "readwrite") {
          window.reminderMigrationAborted = true;
          this.transaction.abort();
        }
        return request;
      };
    });
    await page.reload();
    await page.waitForFunction(() => window.reminderMigrationAborted, undefined, { timeout: 10000 });
    await page.locator(".lg-overview").first().waitFor({ timeout: 10000 });
    details.push("提醒迁移事务中止后，今天页仍然可用。");
  } catch (err) {
    const startupError = await page.getByText(/读不到 cards\.json/).first().textContent({ timeout: 500 }).catch(() => "");
    failures.push(startupError || String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return { id: "startup-bad-reminder", title: "坏提醒条目不阻断首屏和旧卡提醒迁移", details, failures };
}

async function importReminderBackup(page) {
  const backup = {
    schemaVersion: 7, exportedAt: new Date().toISOString(), events: [], tombstones: [], custom: [],
    settings: { tags: [], mode: "normal", myRoutine: ["morning-light"], cadence: {}, skipToday: {} },
    reminders: [
      { id: "morning", cardId: null, label: "早晨", mode: "daily", time: "09:15", on: false, slot: "morning" },
      { id: "card:fatigue-zusanli", cardId: "fatigue-zusanli", label: "备份专有提醒", mode: "daily", time: "09:00", on: true },
    ],
  };
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator('input[type="file"]').setInputFiles({
    name: "reminder-backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)),
  });
}

function assertEditedBackupReminders(reminders) {
  if (reminders?.length !== 2 || !reminders.some((r) => r.id === "morning" && r.time === "08:53" && !r.on) ||
      !reminders.some((r) => r.cardId === "acupressure-by-symptom" && r.time === "09:00")) {
    throw new Error("导入或同步后丢失了提醒编辑、备份的关闭状态或备份独有提醒");
  }
}

export async function checkReminderEditDuringImport({ browser, baseURL }) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const details = [];
  const failures = [];
  try {
    await page.goto(baseURL + "/");
    await page.locator(".lg-overview").first().waitFor();
    await gotoTab(page, "设置");
    const morning = page.getByLabel("早晨提醒时刻");
    await morning.waitFor();
    // 暂停导入提交后的事件读取，让旧提醒控件仍在页面上。
    await page.evaluate(() => {
      const getAll = IDBObjectStore.prototype.getAll;
      IDBObjectStore.prototype.getAll = function (...args) {
        const request = getAll.apply(this, args);
        if (this.name === "events" && this.transaction.mode === "readonly") {
          IDBObjectStore.prototype.getAll = getAll;
          request.addEventListener("success", (event) => {
            event.stopImmediatePropagation();
            window.resumeReminderMigration = () => request.dispatchEvent(new Event("success"));
          }, { once: true });
        }
        return request;
      };
    });
    await importReminderBackup(page);
    await page.waitForFunction(() => Boolean(window.resumeReminderMigration));
    const success = page.getByText("已导入 0 条记录", { exact: true }).first();
    const reportedEarly = await success.isVisible();
    if (await morning.inputValue() !== "07:00") throw new Error("没有命中导入后仍显示旧时刻的窗口");
    await morning.fill("08:53");
    await page.getByText("提醒已保存。", { exact: true }).first().waitFor();
    const saved = await readSettings(page, ["reminders"]);
    if (!saved.reminders?.some((r) => r.label === "备份专有提醒")) {
      throw new Error("旧界面的保存覆盖了刚导入的提醒");
    }
    await page.evaluate(() => window.resumeReminderMigration());
    await success.waitFor();
    const { reminders } = await readSettings(page, ["reminders"]);
    assertEditedBackupReminders(reminders);
    if (reportedEarly) throw new Error("迁移刷新完成前已提示导入成功");
    details.push("导入提交后、刷新完成前修改旧界面，保留这次编辑和备份独有提醒，刷新后才提示导入成功。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await context.close();
  }
  return { id: "reminder-edit-during-import", title: "备份导入期间保存提醒不覆盖新列表", details, failures };
}

export async function checkReminderImportDuringSyncConflict({ browser, baseURL }) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const details = [];
  const failures = [];
  const relay = new URL("/fixture-import-conflict", baseURL).href;
  const passphrase = "browser-import-conflict-fixture";
  const { promise: imported, resolve: releaseConflict } = Promise.withResolvers();
  try {
    const { key } = await deriveSecret(passphrase);
    const past = Date.now() - 60000;
    const blob = await encryptPayload(key, {
      v: 2, deviceId: "fixture-other-device", updatedAt: past, events: [], custom: [], tombstones: [],
      settings: [{ key: "reminders", updatedAt: past, value: [
        { id: "morning", cardId: null, label: "早晨", mode: "daily", time: "06:00", on: true, slot: "morning" },
      ] }],
    });
    const baseVersions = [];
    await page.route(`${relay}/blob/**`, async (route) => {
      const request = route.request();
      if (request.method() === "GET") return route.fulfill({ json: { ...blob, rev: 1, updatedAt: past } });
      baseVersions.push(request.postDataJSON().baseRev);
      if (baseVersions.length === 1) {
        await imported;
        return route.fulfill({ status: 409, json: { ...blob, rev: 2, updatedAt: past } });
      }
      return route.fulfill({ json: { ok: true, rev: 3 } });
    });
    await page.goto(baseURL + "/");
    await page.locator(".lg-overview").first().waitFor();
    await gotoTab(page, "设置");
    await page.getByRole("checkbox", { name: "开启同步" }).check();
    await page.locator(".lg-syncselect").selectOption("http");
    await page.getByLabel("同步服务地址").fill(relay);
    await page.getByLabel(/^写入令牌/).fill("browser-import-conflict-token");
    await page.getByLabel(/^同步口令/).fill(passphrase);
    const firstPut = page.waitForRequest((r) => r.method() === "PUT" && r.url().startsWith(relay));
    await page.getByRole("button", { name: "立即同步" }).click();
    await firstPut;

    await importReminderBackup(page);
    await page.getByText("已导入 0 条记录", { exact: true }).first().waitFor();
    await page.getByLabel("早晨提醒时刻").fill("08:53");
    await page.getByText("提醒已保存。", { exact: true }).first().waitFor();
    const retry = page.waitForResponse((response) => response.request().method() === "PUT" &&
      response.url().startsWith(relay) && response.ok());
    releaseConflict();
    assertEditedBackupReminders(await uploadedReminders((await retry).request(), passphrase));
    await page.getByText(/^同步完成/).first().waitFor();
    assertEditedBackupReminders((await readSettings(page, ["reminders"])).reminders);
    if (baseVersions.join() !== "1,2") throw new Error("409 重试未使用冲突返回的新版本");
    details.push("暂停首次 PUT，导入并编辑后让它返回 409。第二次 PUT 和 IndexedDB 均保留备份和编辑结果。");
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    releaseConflict();
    await context.close();
  }
  return { id: "reminder-import-sync-409", title: "导入和编辑期间收到 409 后保留提醒", details, failures };
}

export async function checkImportRefreshesRoutine({ browser, baseURL }) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 900 } });
  const page = await context.newPage();
  const details = [];
  const failures = [];
  const tmp = path.join(os.tmpdir(), `life-guide-import-check-${Date.now()}.json`);

  const routineInDb = async () =>
    await page.evaluate(async () => {
      // **不写版本号**：旧库 `life-guide` 升到第 3 版时，写死 2 会直接报
      // "The requested version (2) is less than the existing version (3)"。
      // 当前库是 `life-guide-v2`；不带版本打开 = 打开当前那一版（App 已经建好库了）。
      const req = indexedDB.open("life-guide-v2");
      const db = await new Promise((res, rej) => {
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      });
      const row = await new Promise((res, rej) => {
        const r = db.transaction("settings", "readonly").objectStore("settings").get("myRoutine");
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      db.close();
      return row?.value ?? null;
    });

  try {
    await page.goto(baseURL + "/", { waitUntil: "load" });
    await waitForCards(page);
    await seedToday(page);
    const before = await page.locator("div.lg-log").first().locator("article").count();

    // 一份「另一台设备导出的」备份：清单一张卡 + 一条自己的习惯
    // 习惯的时段写 anytime：「随时」的那几张每个时段都在，
    // 检查不该依赖「现在几点」—— 否则中午跑和早上跑结果不一样。
    const backup = {
      schemaVersion: 7,
      reminders: [{
        id: "card:fatigue-zusanli", cardId: "fatigue-zusanli", label: "旧卡提醒",
        mode: "daily", time: "09:00", on: true,
      }],
      tombstones: [],
      exportedAt: new Date().toISOString(),
      events: [],
      settings: { tags: [], mode: "normal", myRoutine: ["morning-light", "my-imported-habit"], cadence: {}, skipToday: {} },
      custom: [
        {
          id: "my-imported-habit",
          name: "从旧设备带来的习惯",
          text: "每天做一点",
          slot: "anytime",
          createdAt: "2026-10-20T09:00:00.000Z",
        },
      ],
    };
    await writeFile(tmp, JSON.stringify(backup, null, 2), "utf8");

    await gotoTab(page, "设置");
    // 导入会替换现有数据，App 先弹确认 —— 这里替用户答「是」。
    page.once("dialog", (d) => d.accept());
    const input = await findFileInput(page);
    await input.setInputFiles(tmp);
    await page.getByText(/已导入\s*\d+\s*条记录/).first().waitFor({ timeout: 10000 });

    await gotoTab(page, "今天");
    await page.waitForTimeout(400);
    const names = await page.locator("div.lg-log").first().locator(".lg-name").allInnerTexts();
    // 界面上能看到的只有那条「随时」的习惯（手册卡属于早晨，
    // 中午看的是日间那一段）；清单里有没有它，看库里的那份。
    if (!names.some((n) => n.includes("从旧设备带来的习惯"))) {
      failures.push(
        `导入后今天页是 ${JSON.stringify(names)}（里面没有备份带来的那条习惯）`,
      );
    } else {
      details.push("导入后今天页出现了备份带来的那条习惯");
    }

    // 再动一下清单：应该接在导入的那份后面，而不是回到导入前的默认清单
    await page.getByRole("button", { name: "加自己的习惯" }).first().click();
    await page.locator(".lg-habitform input[type=text]").first().fill("验收用习惯");
    await page.getByRole("button", { name: "保存" }).first().click();
    await page.waitForTimeout(800);
    const db = await routineInDb();
    // 导入的两条（手册卡 + 自己的习惯）+ 刚加的那一条 = 三条
    if (!Array.isArray(db) || db.length !== 3 || !db.includes("morning-light")) {
      failures.push(
        `导入的清单被改动了：库里现在是 ${JSON.stringify(db)}（应该是导入的两条 + 新加的一条）`,
      );
    } else {
      details.push("之后的改动接在导入的那份后面，没有把导入结果盖掉");
    }
    if (before <= 1) {
      details.push(`（导入前清单是 ${before} 张，本来就少，说明不了问题）`);
    }
    const { reminders } = await readSettings(page, ["reminders"]);
    if (reminders?.[0]?.id !== "card:acupressure-by-symptom" ||
        reminders[0].cardId !== "acupressure-by-symptom" || reminders[0].time !== "09:00") {
      failures.push("导入旧卡提醒后没有迁移到合并后的卡");
    } else {
      details.push("备份里的旧卡提醒已认领到合并后的卡，保留原时刻。");
    }
  } catch (err) {
    failures.push(String(err?.message ?? err));
  } finally {
    await rm(tmp, { force: true }).catch(() => {});
    await context.close();
  }

  return { id: "import-routine", title: "导入备份后清单跟着换", details, failures };
}
