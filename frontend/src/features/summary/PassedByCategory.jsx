import { formatAmount } from '../items/itemFormat.js'

export default function PassedByCategory({ totals }) {
  const maxValue = totals[0]?.cents ?? 0

  return (
    <section className="summary-categories" aria-labelledby="summary-categories-title">
      <h2 className="summary-label" id="summary-categories-title">Passed-on value by category</h2>
      {maxValue > 0 ? (
        <div className="summary-category-chart">
          <dl className="summary-category-bars">
            {totals.map(({ category, cents }) => (
              <div key={category}>
                <dt>{category}</dt>
                <dd>
                  {formatAmount(cents)}
                  <span className="summary-category-track" aria-hidden="true">
                    <span style={{ width: `${cents / maxValue * 100}%` }} />
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="summary-category-scale" aria-hidden="true">
            <span>{formatAmount(0)}</span>
            <span>{formatAmount(maxValue)}</span>
          </div>
        </div>
      ) : (
        <p className="summary-note">
          {totals.length ? 'The items you passed on had no listed value.' : 'Pass on an item to see its value by category.'}
        </p>
      )}
    </section>
  )
}
