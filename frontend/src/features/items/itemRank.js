// Ranking order: position 1 is the top. Ties go to the older item.
export function byRank(a, b) {
  return a.position - b.position || a.id - b.id
}

export function restoreRankedItem(items, item) {
  return [...items.filter((other) => other.id !== item.id), item].sort(byRank)
}
