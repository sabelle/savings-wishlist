// Waiting period, decisions, and totals. Plain functions shared by the wishlist and history pages.

const DAY_MS = 24 * 60 * 60 * 1000

// "Wait longer" choices, in days. Keep in sync with WAIT_OPTIONS in backend/src/features/items/items.routes.js.
export const WAIT_OPTIONS = [3, 7, 14, 30]

// Waiting-period state for one wishlist item. now is a timestamp (see useNow).
export function waitInfo(item, now) {
  const start = new Date(item.waitStartedAt).getTime()
  const end = new Date(item.waitUntil).getTime()
  const isReady = end <= now
  const totalDays = Math.max(1, Math.round((end - start) / DAY_MS))
  return {
    isReady,
    // Capped at the wait's length: now can be up to a minute old (see useNow), which would
    // make a wait that just started show one day too many.
    daysLeft: isReady ? 0 : Math.min(totalDays, Math.ceil((end - now) / DAY_MS)),
    totalDays,
  }
}

// "1 day left", "9 days left"
export function daysLeftText(daysLeft) {
  return `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`
}

function sumPrices(items, key) {
  return items.reduce((total, item) => total + item[key], 0)
}

// Totals for the decided items. Each uses the price saved at decision time, so editing
// an item never changes them (DESIGN.md §11).
export function decisionTotals(decided) {
  const passed = decided.filter((item) => item.status === 'passed')
  const purchased = decided.filter((item) => item.status === 'purchased')
  return {
    passed,
    purchased,
    passedCents: sumPrices(passed, 'decidedPriceCents'),
    spentCents: sumPrices(purchased, 'decidedPriceCents'),
  }
}

// Combined listed price of the items still on the wishlist.
export function wishlistValue(items) {
  return sumPrices(items, 'priceCents')
}

// Whole-number percent of the item's price covered by passed-on value.
// null when there is nothing to measure (no item, or a free item).
export function pricePercent(passedCents, item) {
  if (!item || item.priceCents <= 0) return null
  return Math.floor((passedCents / item.priceCents) * 100)
}

// How far passed-on value goes toward the top item's price, or '' if there is nothing to measure.
export function priceProgressText(passedCents, topItem) {
  const percent = pricePercent(passedCents, topItem)
  if (percent === null) return ''
  return percent >= 100 ? 'That reaches your top item’s price.' : `That’s ${percent}% of your top item’s price.`
}
