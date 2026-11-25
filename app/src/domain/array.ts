/** Keep copy-sorting available on WebViews without Array.prototype.toSorted. */
export function sortedCopy<T>(items: readonly T[], compare?: (a: T, b: T) => number): T[] {
  return typeof items.toSorted === "function"
    ? items.toSorted(compare)
    : Array.from(items).sort(compare);
}
