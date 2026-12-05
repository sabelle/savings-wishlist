import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList'
import HandCoins from 'lucide-react/icons/hand-coins'
import Hourglass from 'lucide-react/icons/hourglass'
import ShoppingBag from 'lucide-react/icons/shopping-bag'
import { useState } from 'react'
import { categoryLabel } from '../categories/categoryLabel.js'
import { ItemImage } from './ItemCard.jsx'
import { WAIT_OPTIONS, daysLeftText, goalPercent, waitInfo } from './decisions.js'
import { formatPrice } from './itemFormat.js'

// What passing on this item would do to goal progress. Passing on the goal itself makes the
// next item the goal. items is the wishlist in rank order.
function passOutcome(item, items, passedCents) {
  const added = `Adds ${formatPrice(item.priceCents)} to your passed-on value.`
  const goalAfter = items.find((other) => other.id !== item.id)

  if (item.id === items[0]?.id) {
    return goalAfter ? `${added} ${goalAfter.name} becomes your goal.` : added
  }

  const percent = goalPercent(passedCents + item.priceCents, goalAfter)
  if (percent === null) return added
  if (percent >= 100) return `${added} That reaches your goal's price.`
  return `${added} That's ${percent}% of your goal.`
}

function Choice({ icon, title, description, isPressed, isDisabled, onClick }) {
  return (
    <button
      type="button"
      className="decision-choice"
      aria-pressed={isPressed}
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

// Asks "Worth the wait?": bought it, passed on it, or wait longer. Deciding before the
// wait is over is allowed (DESIGN.md: users can record early purchases).
// onDecide(item, decision, days) saves it; if it throws, the error shows here.
export default function DecisionDialog({ item, items, passedCents, now, onDecide, onClose }) {
  const [isChoosingWait, setIsChoosingWait] = useState(false)
  const [days, setDays] = useState('7')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const isPhone = useMediaQuery('(max-width: 32rem)')

  const wait = waitInfo(item, now)
  const price = formatPrice(item.priceCents)
  const rank = items.findIndex((other) => other.id === item.id) + 1

  async function decide(decision) {
    if (isSaving) return
    setIsSaving(true)
    setSaveError('')
    try {
      await onDecide(item, decision, decision === 'wait' ? Number(days) : undefined)
    } catch (error) {
      setSaveError(error.message)
      setIsSaving(false)
    }
  }

  function handleOpenChange(isOpen) {
    if (!isOpen && !isSaving) onClose()
  }

  return (
    <Dialog
      isOpen
      onOpenChange={handleOpenChange}
      purpose="form"
      width={520}
      variant={isPhone ? 'fullscreen' : 'standard'}
      maxHeight="90dvh"
    >
      <DialogHeader
        title={<>Worth the <em>wait?</em></>}
        subtitle={wait.isReady
          ? `Your ${wait.totalDays}-day wait is over. Do you still want it?`
          : `${daysLeftText(wait.daysLeft)} in your wait. You can still decide now.`}
        onOpenChange={handleOpenChange}
      />

      <div className="decision-dialog">
        <div className="decision-item">
          <ItemImage src={item.imageUrl} name={item.name} />
          <div>
            <p className="decision-item-name">{item.name}</p>
            <p className="item-meta">{categoryLabel(item.category)} · Rank {rank}{rank === 1 && ', my goal'}</p>
          </div>
          <p className="item-price">{price}</p>
        </div>

        <div className="decision-choices">
          <Choice
            icon={<ShoppingBag size={18} />}
            title="I bought it"
            description={`Adds ${price} to your spending.`}
            isDisabled={isSaving}
            onClick={() => decide('purchased')}
          />
          <Choice
            icon={<HandCoins size={18} />}
            title="I'll pass on it"
            description={passOutcome(item, items, passedCents)}
            isDisabled={isSaving}
            onClick={() => decide('passed')}
          />
          <Choice
            icon={<Hourglass size={18} />}
            title="Not sure yet"
            description="Wait a little longer before deciding."
            isPressed={isChoosingWait}
            isDisabled={isSaving}
            onClick={() => setIsChoosingWait((isOpen) => !isOpen)}
          />
        </div>

        {isChoosingWait && (
          <div className="decision-wait">
            <RadioList label="Wait for" value={days} onChange={setDays} orientation="horizontal">
              {WAIT_OPTIONS.map((option) => (
                <RadioListItem key={option} value={String(option)} label={`${option} days`} />
              ))}
            </RadioList>
            <Button label="Start new wait" variant="primary" isLoading={isSaving} onClick={() => decide('wait')} />
          </div>
        )}

        {saveError && <Banner status="error" title={`Couldn't save. ${saveError}`} role="alert" />}
      </div>
    </Dialog>
  )
}
