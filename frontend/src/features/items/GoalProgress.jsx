import { InfoTip } from '@astryxdesign/core/InfoTip'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { goalPercent } from './decisions.js'
import { formatAmount } from './itemFormat.js'

// On the goal card: passed-on value compared with the goal's price (DESIGN.md §11).
// It is a playful comparison, never money the user has, so an info tip says so.
export default function GoalProgress({ goal, passedCents }) {
  const percent = goalPercent(passedCents, goal)

  if (percent === null) {
    return (
      <div className="goal-progress">
        <p className="goal-progress-text">This item is free, so there&apos;s nothing to track.</p>
      </div>
    )
  }

  return (
    <div className="goal-progress">
      <ProgressBar
        label="Passed-on value compared with your goal's price"
        isLabelHidden
        value={Math.min(percent, 100)}
        max={100}
        variant={percent >= 100 ? 'success' : 'accent'}
      />
      <p className="goal-progress-text">
        <strong>{formatAmount(passedCents)}</strong> passed on · {percent}%
        {percent >= 100 && '. Your passed-on value has reached this item’s price.'}
        <InfoTip
          className="goal-progress-info"
          label="About passed-on value"
          content="Based on the listed prices of items you decided not to buy. It isn't actual savings."
        />
      </p>
    </div>
  )
}
