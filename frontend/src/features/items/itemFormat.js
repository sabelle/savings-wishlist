const priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const wholeDollarFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

// 0 -> "Free", 4500 -> "$45", 1999 -> "$19.99", 125000 -> "$1,250"
export function formatPrice(priceCents) {
  if (priceCents === 0) return 'Free'
  const dollars = priceCents / 100
  return priceCents % 100 === 0 ? wholeDollarFormat.format(dollars) : priceFormat.format(dollars)
}

// For totals, where 0 means "nothing yet", not "Free": 0 -> "$0", 4500 -> "$45", 1999 -> "$19.99"
export function formatAmount(cents) {
  return cents === 0 ? '$0' : formatPrice(cents)
}

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const dateWithYearFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

// "Dec 3" this year, "Dec 3, 2025" for other years.
export function formatAddedDate(createdAt) {
  const date = new Date(createdAt)
  const isThisYear = date.getFullYear() === new Date().getFullYear()
  return (isThisYear ? dateFormat : dateWithYearFormat).format(date)
}
