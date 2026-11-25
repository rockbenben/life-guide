import { expect, it } from "vitest";
import { sortedCopy } from "../../src/domain/array.ts";

it("旧 WebView 的排序兼容路径保留原数组和同值次序", () => {
  const original = [{ priority: 2 }, { priority: 1 }, { priority: 2 }];
  const items = original.slice();
  Object.defineProperty(items, "toSorted", { value: undefined });
  const result = sortedCopy(Object.freeze(items), (a, b) => a.priority - b.priority);
  expect(result[0]).toBe(original[1]);
  expect(result[1]).toBe(original[0]);
  expect(result[2]).toBe(original[2]);
  expect(items).toEqual(original);
});
