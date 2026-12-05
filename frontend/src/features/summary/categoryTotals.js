import { categoryLabel } from '../categories/categoryLabel.js'

export function totalsByCategory(items) {
  const totals = new Map()
  for (const item of items) {
    const category = categoryLabel(item.category)
    totals.set(category, (totals.get(category) ?? 0) + item.decidedPriceCents)
  }
  return Array.from(totals, ([category, cents]) => ({ category, cents }))
    .sort((a, b) => b.cents - a.cents || a.category.localeCompare(b.category))
}
