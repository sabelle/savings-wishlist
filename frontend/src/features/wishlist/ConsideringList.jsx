import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import Bookmark from 'lucide-react/icons/bookmark'
import ItemThumb from './ItemThumb.jsx'
import { categoryLabels, daysAgo, formatMoney, waitInfo } from './itemMath.js'

function ConsideringRow({ item, rank, isTopGoal, now, onDecide }) {
  const wait = waitInfo(item, now)
  const waitLabel = wait.isReady
    ? 'Wait is over'
    : `${wait.daysLeft} ${wait.daysLeft === 1 ? 'day' : 'days'} left`

  return (
    <li className={`item-row${wait.isReady ? ' is-ready' : ''}`}>
      <span className="item-rank" aria-label={`Rank ${rank}`}>{String(rank).padStart(2, '0')}</span>
      <ItemThumb item={item} />
      <div className="item-main">
        <p className="item-name">
          {item.link ? <a href={item.link} target="_blank" rel="noreferrer">{item.name}</a> : item.name}
          {isTopGoal && <Badge label="Top goal" variant="blue" />}
        </p>
        <p className="item-meta">{categoryLabels[item.category]} · Added {daysAgo(item.createdAt, now)}</p>
        <div className="item-wait">
          <ProgressBar
            label={`Waiting period for ${item.name}`}
            isLabelHidden
            value={Math.round(wait.progress * 100)}
            max={100}
            variant={wait.isReady ? 'warning' : 'accent'}
          />
          <span className="item-wait-label">{waitLabel}</span>
        </div>
      </div>
      <div className="item-side">
        <span className="item-price">{formatMoney(item.priceCents)}</span>
        <Badge label={wait.isReady ? 'Ready to decide' : 'Waiting'} variant={wait.isReady ? 'warning' : 'neutral'} />
      </div>
      <div className="item-action">
        <Button
          label={wait.isReady ? 'Decide now' : 'Decide early'}
          variant={wait.isReady ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => onDecide(item)}
        />
      </div>
    </li>
  )
}

export default function ConsideringList({ items, ready, topGoal, now, onDecide }) {
  if (items.length === 0) {
    return (
      <div className="wishlist-empty">
        <Bookmark size={19} strokeWidth={1.7} aria-hidden="true" />
        <p>Nothing on the wishlist right now. Add something you&apos;re thinking about.</p>
      </div>
    )
  }

  // Ready items come first so they're easy to act on; within each group the stored rank decides order.
  const rankOf = new Map(items.map((item, index) => [item.id, index + 1]))
  const readyIds = new Set(ready.map((item) => item.id))
  const ordered = [...ready, ...items.filter((item) => !readyIds.has(item.id))]

  return (
    <ol className="item-list">
      {ordered.map((item) => (
        <ConsideringRow
          key={item.id}
          item={item}
          rank={rankOf.get(item.id)}
          isTopGoal={item.id === topGoal?.id}
          now={now}
          onDecide={onDecide}
        />
      ))}
    </ol>
  )
}
