import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { formatMoney, goalPercent } from './itemMath.js'

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

function Goal({ goal, earnedCents }) {
  if (!goal) {
    return <p className="goal-empty">Your top-ranked wishlist item becomes your goal.</p>
  }

  const percent = goalPercent(earnedCents, goal)
  return (
    <div className="goal">
      <p className="summary-label">Goal · your #1 wishlist item</p>
      <p className="goal-name">
        <span>{goal.name}</span> <span className="goal-price">{formatMoney(goal.priceCents)}</span>
      </p>
      {percent === null ? (
        <p className="summary-note">This item is listed at $0, so there&apos;s nothing to track.</p>
      ) : (
        <>
          <ProgressBar
            label="Passed-on value compared with your goal's price"
            isLabelHidden
            value={Math.min(percent, 100)}
            max={100}
            variant={percent >= 100 ? 'success' : 'accent'}
          />
          <p className="summary-note">
            <strong>{percent}%</strong> · {formatMoney(earnedCents)} earned of {formatMoney(goal.priceCents)}
            {percent >= 100 && '. Your passed-on total has reached this item’s price.'}
          </p>
        </>
      )}
    </div>
  )
}

export default function WishlistSummary({ summary }) {
  const { earnedCents, spentCents, consideringCents, passed, purchased, considering, topGoal } = summary

  return (
    <section className="summary" aria-label="Spending summary">
      <dl className="summary-totals">
        <div className="summary-total is-earned">
          <dt className="summary-label">Money earned</dt>
          <dd className="summary-value">{formatMoney(earnedCents)}</dd>
          <dd className="summary-note">{plural(passed.length, 'item')} passed on</dd>
        </div>
        <div className="summary-total">
          <dt className="summary-label">Spent</dt>
          <dd className="summary-value">{formatMoney(spentCents)}</dd>
          <dd className="summary-note">{plural(purchased.length, 'item')} bought</dd>
        </div>
        <div className="summary-total">
          <dt className="summary-label">Still considering</dt>
          <dd className="summary-value">{formatMoney(consideringCents)}</dd>
          <dd className="summary-note">{plural(considering.length, 'item')}</dd>
        </div>
      </dl>
      <Goal goal={topGoal} earnedCents={earnedCents} />
      <p className="summary-fineprint">
        Money earned is the listed price of items you decided not to buy. It isn&apos;t actual cash savings.
      </p>
    </section>
  )
}
