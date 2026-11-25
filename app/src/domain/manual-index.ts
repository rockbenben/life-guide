/** cards.json 的 articlePath 带来源目录前缀，manual.json 的 path 用手册内相对路径。 */
export function findArticle<T extends { path: string }>(
  articles: readonly T[],
  path: string,
): T | null {
  const target = path.replace(/\\/g, "/");
  return articles.find((article) => {
    const candidate = article.path.replace(/\\/g, "/");
    return candidate === target || target.endsWith("/" + candidate);
  }) ?? null;
}
