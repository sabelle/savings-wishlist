import { IconButton } from '@astryxdesign/core/IconButton'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { useTooltip } from '@astryxdesign/core/Tooltip'
import Info from 'lucide-react/icons/info'
import { useCallback, useState } from 'react'
import { goalPercent } from './decisions.js'
import { formatAmount } from './itemFormat.js'

// Goal progress: the passed-on value compared with the goal's price.
// It's a playful number, not real money, so the ⓘ says so.
export default function GoalProgress({ goal, passedCents }) {
  const percent = goalPercent(passedCents, goal)
  const isReached = percent >= 100
  // At 100% or more, show "Reached" instead of a number like 197%.
  const valueText = isReached ? 'Reached' : `${percent}%`
  // The ⓘ tip opens to the side so it doesn't cover the bar.
  // Hover or focus shows it; a click or tap keeps it open.
  const [isTipShown, setIsTipShown] = useState(false)
  const { ref: tipRef, describedBy, renderTooltip, show, hide } = useTooltip({
    placement: 'end',
    alignment: 'start',
    // Wrapped in useCallback, as Astryx asks.
    onShow: useCallback(() => setIsTipShown(true), []),
    onHide: useCallback(() => setIsTipShown(false), []),
  })

  if (percent === null) {
    return (
      <div className="goal-progress">
        <p className="goal-progress-text">This item is free, so there&apos;s nothing to track.</p>
      </div>
    )
  }

  return (
    <div className="goal-progress">
      {/* The percent above the end of the bar. Screen readers get it from the bar. */}
      <p className="goal-progress-value" aria-hidden="true">{valueText}</p>
      <ProgressBar
        label="Passed-on value compared with your goal's price"
        isLabelHidden
        formatValueLabel={() => valueText}
        value={Math.min(percent, 100)}
        max={100}
        variant={isReached ? 'success' : 'accent'}
      />
      {/* A div, not a p, because the tooltip adds a div inside it. */}
      <div className="goal-progress-text">
        <strong>{formatAmount(passedCents)}</strong> passed on
        {isReached && '. Your passed-on value has reached this item’s price.'}
        <IconButton
          ref={tipRef}
          label="About passed-on value"
          icon={<Info size={16} aria-hidden="true" />}
          variant="ghost"
          size="sm"
          className="goal-progress-info"
          aria-describedby={describedBy}
          aria-expanded={isTipShown}
          onClick={() => (isTipShown ? hide() : show())}
        />
        {renderTooltip('Based on the listed prices of items you decided not to buy. It isn\'t actual savings.')}
      </div>
    </div>
  )
}
