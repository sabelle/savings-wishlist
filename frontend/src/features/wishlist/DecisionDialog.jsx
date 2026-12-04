import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList'
import HandCoins from 'lucide-react/icons/hand-coins'
import Hourglass from 'lucide-react/icons/hourglass'
import ShoppingBag from 'lucide-react/icons/shopping-bag'
import { useState } from 'react'
import ItemThumb from './ItemThumb.jsx'
import { WAIT_OPTIONS, categoryLabels, formatMoney, goalPercent, waitInfo } from './itemMath.js'

// What passing on this item would do to goal progress. If the item is the goal itself,
// the next-ranked item becomes the goal.
function passOutcome(item, summary) {
  const added = `Adds ${formatMoney(item.priceCents)} to money earned.`
  const nextGoal = summary.considering.find((other) => other.id !== item.id) ?? null

  if (item.id === summary.topGoal?.id) {
    return nextGoal ? `${added} ${nextGoal.name} becomes your new goal.` : added
  }

  const percent = goalPercent(summary.earnedCents + item.priceCents, nextGoal)
  if (percent === null) return added
  if (percent >= 100) return `${added} That reaches your goal item's price.`
  return `${added} That puts you at ${percent}% of your goal.`
}

function Choice({ icon, title, description, isSelected, onClick, isDisabled }) {
  return (
    <button
      type="button"
      className="decision-choice"
      aria-pressed={isSelected === undefined ? undefined : isSelected}
      disabled={isDisabled}
      onClick={onClick}
    >
      <span className="decision-choice-icon" aria-hidden="true">{icon}</span>
      <span>
        <span className="decision-choice-title">{title}</span>
        <span className="decision-choice-description">{description}</span>
      </span>
    </button>
  )
}

export default function DecisionDialog({ item, rank, summary, now, onClose, onDecide }) {
  const [isWaiting, setIsWaiting] = useState(false)
  const [days, setDays] = useState('7')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const wait = waitInfo(item, now)
  const price = formatMoney(item.priceCents)

  async function decide(decision) {
    if (pending) return
    setPending(true)
    setError('')
    try {
      await onDecide(item, decision, decision === 'wait' ? Number(days) : undefined)
    } catch (error) {
      setError(error.message)
      setPending(false)
    }
  }

  return (
    <Dialog isOpen onOpenChange={(isOpen) => !isOpen && !pending && onClose()} width={460}>
      <DialogHeader
        title={wait.isReady ? `Your ${wait.totalDays}-day wait is up` : 'Deciding early'}
        subtitle={
          wait.isReady
            ? 'Do you still want it? Pick what you did, or give yourself more time.'
            : `${wait.daysLeft} ${wait.daysLeft === 1 ? 'day' : 'days'} left in your wait. You can still decide now.`
        }
        onOpenChange={(isOpen) => !isOpen && !pending && onClose()}
      />

      <div className="decision-item">
        <ItemThumb item={item} />
        <div>
          <p className="item-meta">{categoryLabels[item.category]} · Rank #{rank}</p>
          <p className="item-name">{item.name}</p>
        </div>
        <span className="item-price">{price}</span>
      </div>

      <div className="decision-choices">
        <Choice
          icon={<ShoppingBag size={18} />}
          title="Yes, I bought it"
          description={`Adds ${price} to your total spent.`}
          isDisabled={pending}
          onClick={() => decide('purchased')}
        />
        <Choice
          icon={<HandCoins size={18} />}
          title="No, I'll pass on it"
          description={passOutcome(item, summary)}
          isDisabled={pending}
          onClick={() => decide('passed')}
        />
        <Choice
          icon={<Hourglass size={18} />}
          title="Not sure yet, wait longer"
          description="Pick a new waiting period."
          isSelected={isWaiting}
          isDisabled={pending}
          onClick={() => setIsWaiting((open) => !open)}
        />
      </div>

      {isWaiting && (
        <div className="decision-wait">
          <RadioList label="New waiting period" value={days} onChange={setDays} orientation="horizontal">
            {WAIT_OPTIONS.map((option) => (
              <RadioListItem key={option} value={String(option)} label={`${option} days`} />
            ))}
          </RadioList>
          <Button label="Start new wait" variant="primary" isLoading={pending} onClick={() => decide('wait')} />
        </div>
      )}

      {error && (
        <div className="decision-error">
          <Banner status="error" title={error} role="alert" />
        </div>
      )}
    </Dialog>
  )
}
