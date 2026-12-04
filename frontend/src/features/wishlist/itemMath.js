const DAY = 24 * 60 * 60 * 1000

export const WAIT_OPTIONS = [3, 7, 14, 30]

export const categoryLabels = { clothes: 'Clothes', tech: 'Tech', home: 'Home', other: 'Other' }

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const wholeDollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export function formatMoney(cents) {
  return cents % 100 === 0 ? wholeDollars.format(cents / 100) : dollars.format(cents / 100)
}

export function daysAgo(date, now) {
  const days = Math.floor((now - new Date(date)) / DAY)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  return `${days} days ago`
}

// Waiting-period state for one item. Readiness is independent of the item's decision status.
export function waitInfo(item, now) {
  const start = new Date(item.waitStartedAt).getTime()
  const end = new Date(item.waitUntil).getTime()
  const isReady = end <= now
  return {
    isReady,
    daysLeft: isReady ? 0 : Math.ceil((end - now) / DAY),
    totalDays: Math.max(1, Math.round((end - start) / DAY)),
    progress: isReady ? 1 : Math.min(1, Math.max(0, (now - start) / (end - start))),
  }
}

// Everything the wishlist screen needs, derived from the raw items list.
export function summarize(items, now) {
  const considering = items
    .filter((item) => item.status === 'considering')
    .sort((a, b) => a.rank - b.rank || a.id - b.id)
  const byNewestDecision = (a, b) => new Date(b.decidedAt) - new Date(a.decidedAt)
  const purchased = items.filter((item) => item.status === 'purchased').sort(byNewestDecision)
  const passed = items.filter((item) => item.status === 'passed').sort(byNewestDecision)
  const sum = (list, key) => list.reduce((total, item) => total + item[key], 0)

  return {
    considering,
    purchased,
    passed,
    ready: considering.filter((item) => waitInfo(item, now).isReady),
    topGoal: considering[0] ?? null,
    consideringCents: sum(considering, 'priceCents'),
    spentCents: sum(purchased, 'decidedPriceCents'),
    earnedCents: sum(passed, 'decidedPriceCents'),
  }
}

// Whole-number percent of the goal price covered by passed-on value. Null when there is nothing to measure.
export function goalPercent(earnedCents, goal) {
  if (!goal || goal.priceCents <= 0) return null
  return Math.floor((earnedCents / goal.priceCents) * 100)
}
