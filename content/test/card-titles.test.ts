import path from "node:path";
import { expect, it } from "vitest";

import { NAME_MAX } from "../../app/src/domain/lines.ts";
import { buildBundle } from "../src/build.ts";
import { cardTitles } from "../src/card-titles.ts";
import { loadAllCards } from "../src/cards/load.ts";

it("标题能完整显示且互不重复，改名后保留原名供搜索", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const articles = loadAllCards(path.join(root, "cards")).map(({ data }) => data);
  const { cards } = buildBundle(articles, root);
  const source = new Map(articles.flatMap((a) => a.cards.map((c) => [c.id, c.name] as const)));
  expect(new Set(cards.map((c) => c.name)).size).toBe(cards.length);
  for (const { id, name, originalName } of cards) {
    expect(name, id).toBeTruthy();
    expect(name!.length, id).toBeLessThanOrEqual(NAME_MAX);
    expect(originalName ?? name, id).toBe(source.get(id));
  }
  expect(cards.filter((c) => c.originalName)).toHaveLength(cardTitles.size);
  expect(cards.find((c) => c.id === "morning-light")?.name).toBe("晒晨光");
});
