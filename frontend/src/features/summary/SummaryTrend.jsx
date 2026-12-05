import { useMemo } from 'react'
import { formatAmount } from '../items/itemFormat.js'
import SummaryChart from './SummaryChart.jsx'

function cumulativePoints(passed) {
  const byDate = new Map()
  for (const item of passed) {
    const day = new Date(item.decidedAt).setHours(0, 0, 0, 0)
    byDate.set(day, (byDate.get(day) ?? 0) + item.decidedPriceCents)
  }

  const days = [...byDate.keys()].sort((a, b) => a - b)
  const baseline = new Date(days[0])
  baseline.setDate(baseline.getDate() - 1)
  const dayAfterLast = new Date(days.at(-1))
  dayAfterLast.setDate(dayAfterLast.getDate() + 1)
  let total = 0
  const points = days.map((day) => {
    total += byDate.get(day)
    return { x: day, y: total }
  })
  // Hold the final total until the end of the last plotted day.
  return [{ x: baseline.getTime(), y: 0 }, ...points, { x: dayAfterLast.getTime() - 1, y: total }]
}

export default function SummaryTrend({ passed, passedCents }) {
  const points = useMemo(() => passed.length > 0 ? cumulativePoints(passed) : [], [passed])

  return (
    <section className="summary-value" aria-labelledby="summary-value-title">
      <h2 className="summary-label" id="summary-value-title">Passed-on value over time</h2>
      <div className="summary-value-heading">
        <p className="summary-total">{formatAmount(passedCents)}</p>
        <p className="summary-pass-count">{passed.length} {passed.length === 1 ? 'item' : 'items'} passed on</p>
      </div>
      {points.length > 0 ? (
        <SummaryChart
          label={`Cumulative passed-on value by decision date, rising from $0 to ${formatAmount(passedCents)}.`}
          points={points}
        />
      ) : (
        <p className="summary-note">Your chart will start with the first item you pass on.</p>
      )}
    </section>
  )
}
