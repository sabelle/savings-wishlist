import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { useState } from 'react'
import ItemThumb from './ItemThumb.jsx'
import { categoryLabels, daysAgo, formatMoney } from './itemMath.js'

function DecidedRow({ item, now, onMoveBack }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const isPassed = item.status === 'passed'
  const price = formatMoney(item.decidedPriceCents)

  async function handleMoveBack() {
    setPending(true)
    setError('')
    try {
      await onMoveBack(item)
    } catch (error) {
      setError(error.message)
      setPending(false)
    }
  }

  return (
    <li className="item-row is-decided">
      <ItemThumb item={item} />
      <div className="item-main">
        <p className="item-name">{item.name}</p>
        <p className="item-meta">
          {categoryLabels[item.category]} · {isPassed ? 'Passed' : 'Bought'} {daysAgo(item.decidedAt, now)}
        </p>
        {error && <p className="item-error" role="alert">{error}</p>}
      </div>
      <div className="item-side">
        <span className="item-price">{price}</span>
        <Badge
          label={isPassed ? `+${price} earned` : `${price} spent`}
          variant={isPassed ? 'success' : 'neutral'}
        />
      </div>
      <div className="item-action">
        <Button
          label="Move back"
          variant="ghost"
          size="sm"
          isLoading={pending}
          tooltip="Return it to your wishlist"
          onClick={handleMoveBack}
        />
      </div>
    </li>
  )
}

export default function DecidedList({ items, kind, now, onMoveBack }) {
  const isPassed = kind === 'passed'
  return (
    <>
      <p className="tab-note">
        {isPassed
          ? 'Items you decided not to buy. Their listed prices count toward money earned.'
          : 'Items you decided to buy. These count toward your total spent.'}
      </p>
      {items.length === 0 ? (
        <p className="tab-empty">
          {isPassed ? 'Nothing passed on yet. Not everything needs to come home with you.' : 'No purchases recorded yet.'}
        </p>
      ) : (
        <ul className="item-list">
          {items.map((item) => (
            <DecidedRow key={item.id} item={item} now={now} onMoveBack={onMoveBack} />
          ))}
        </ul>
      )}
    </>
  )
}
