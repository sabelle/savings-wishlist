import ArrowRight from 'lucide-react/icons/arrow-right'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { formatAmount } from '../items/itemFormat.js'
import SummaryChart from './SummaryChart.jsx'

const SLICE_COLORS = ['#193bbb', '#f8e492', '#5571b8', '#358078', '#bb7054', '#815f94', '#7f8949', '#8fc3f2']

export default function SummarySpending({ totals, spentCents }) {
  const spentAmount = formatAmount(spentCents)
  const slices = useMemo(() => totals
    .filter(({ cents }) => cents > 0)
    .map((total, index) => ({
      ...total,
      color: SLICE_COLORS[index] ?? `hsl(${Math.round((index * 137.51) % 360)} 48% 46%)`,
    })), [totals])

  return (
    <section aria-labelledby="summary-spending-title">
      <h2 className="summary-section-title" id="summary-spending-title">Total spending by category</h2>
      <p className="summary-spending-total"><strong>{spentAmount}</strong> spent in total</p>
      {slices.length > 0 ? (
        <div className="summary-spending-chart">
          <SummaryChart
            label={`Share of ${spentAmount} total spending by category. The legend lists each amount.`}
            slices={slices}
          />
          <dl className="summary-receipt summary-spending-legend">
            {slices.map(({ category, cents, color }) => (
              <div key={category}>
                <dt>
                  <span className="summary-spending-swatch" style={{ backgroundColor: color }} aria-hidden="true" />
                  <span>{category}</span>
                </dt>
                <dd>{formatAmount(cents)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <p className="summary-note">
          {totals.length ? 'No spending to chart yet.' : 'Record a purchase to see your spending by category.'}
        </p>
      )}
      <Link to="/history" className="summary-link text-link">
        View history <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  )
}
