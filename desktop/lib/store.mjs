/**
 * 一个很小的 JSON 存储：存在 userData 里，存窗口大小、位置这类小状态。
 *
 * 纯 Node（不 import electron），所以能在 node --test 里跑。
 * 损坏时用默认值启动，但保留原文件；只有不存在才创建新文件。
 */
import fs from "node:fs";
import path from "node:path";

export function createStore(dir, filename = "window-state.json") {
  const file = path.join(dir, filename);

  function read() {
    try {
      const data = JSON.parse(fs.readFileSync(file, "utf8"));
      return data && typeof data === "object" && !Array.isArray(data) ? data : null;
    } catch (error) {
      return error.code === "ENOENT" ? {} : null;
    }
  }

  return {
    get(key, fallback) {
      const data = read();
      return data && Object.hasOwn(data, key) ? data[key] : fallback;
    },
    set(key, value) {
      const data = read();
      if (!data) return;
      const tmp = `${file}.${process.pid}.tmp`;
      try {
        fs.mkdirSync(dir, { recursive: true });
        data[key] = value;
        fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
        fs.renameSync(tmp, file);
      } catch {
        try { fs.rmSync(tmp, { force: true }); } catch { /* 已有窗口仍可使用 */ }
      }
    },
  };
}
