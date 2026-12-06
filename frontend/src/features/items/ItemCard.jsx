import { Button } from '@astryxdesign/core/Button'
import { IconButton } from '@astryxdesign/core/IconButton'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import ExternalLink from 'lucide-react/icons/external-link'
import Hourglass from 'lucide-react/icons/hourglass'
import Pencil from 'lucide-react/icons/pencil'
import Star from 'lucide-react/icons/star'
import Trash2 from 'lucide-react/icons/trash-2'
import { useEffect, useRef, useState } from 'react'
import { categoryLabel } from '../categories/categoryLabel.js'
import GoalProgress from './GoalProgress.jsx'
import { daysLeftText, waitInfo } from './decisions.js'
import { formatAddedDate, formatPrice } from './itemFormat.js'

function getHostname(link) {
  return new URL(link).hostname.replace(/^www\./, '')
}

// The item's image, or the first letter of its name if there's no image.
// Used by the card and the form preview. children go on top (the rank tab).
export function ItemImage({ src, name, onError, children }) {
  if (!src) {
    return (
      <div className="item-image item-image-placeholder" aria-hidden="true">
        {name.charAt(0).toUpperCase()}
        {children}
      </div>
    )
  }

  return (
    <div className="item-image">
      <img src={src} alt="" loading="lazy" onError={onError} />
      {children}
    </div>
  )
}

// The star next to rank 1, on the card's rank tab and in the ranking dialog.
// Screen readers skip it; they hear "Rank 1 of N" in the heading.
export function GoalStar() {
  return <Star className="goal-star" strokeWidth={1.75} aria-hidden="true" />
}

// The waiting period and the Decide button. Before the wait ends it shows the days left.
// It's the same button in both states, so focus stays on it after "wait longer".
function WaitRow({ item, now, onDecide }) {
  const wait = waitInfo(item, now)

  return (
    <div className={wait.isReady ? 'item-wait is-ready' : 'item-wait'}>
      {!wait.isReady && (
        <span className="item-wait-text">
          <Hourglass size={14} aria-hidden="true" />
          {daysLeftText(wait.daysLeft)}
        </span>
      )}
      <Button
        label={wait.isReady ? `Ready to decide on ${item.name}` : `Decide on ${item.name} early`}
        variant={wait.isReady ? 'secondary' : 'ghost'}
        className="item-decide"
        onClick={(event) => onDecide(item, event.currentTarget)}
      >
        {wait.isReady ? 'Ready to decide' : 'Decide'}
      </Button>
    </div>
  )
}

// isFeatured: show the goal as the big card at the top. now: the current time.
// passedCents: the passed-on value, for goal progress.
export default function ItemCard({
  item,
  rank,
  rankTotal,
  isFeatured,
  isHighlighted,
  now,
  passedCents,
  onHighlightEnd,
  onEdit,
  onDelete,
  onDecide,
}) {
  const [failedImageUrl, setFailedImageUrl] = useState(null)
  const hostname = item.link && getHostname(item.link)
  const cardRef = useRef(null)
  const isGoal = rank === 1
  const className = ['item-card', isFeatured && 'is-featured', isHighlighted && 'is-highlighted']
    .filter(Boolean)
    .join(' ')

  // Scroll a just-saved card into view (new items go to the bottom).
  // "nearest" does nothing if it's already visible.
  useEffect(() => {
    if (!isHighlighted) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    cardRef.current?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [isHighlighted])

  return (
    <article
      ref={cardRef}
      className={className}
      // Only the save glow ends the highlight; other animations also reach this handler.
      onAnimationEnd={(event) => event.animationName === 'item-saved' && onHighlightEnd()}
    >
      <ItemImage
        src={item.imageUrl === failedImageUrl ? null : item.imageUrl}
        name={item.name}
        onError={() => setFailedImageUrl(item.imageUrl)}
      >
        {/* Screen readers get the rank from the heading instead. */}
        <span className="item-rank" aria-hidden="true">
          {isGoal && <GoalStar />}
          {rank}
        </span>
      </ItemImage>
      <h2 className="item-name">
        <VisuallyHidden>Rank {rank} of {rankTotal}: </VisuallyHidden>
        {item.name}
      </h2>
      <p className="item-price">{formatPrice(item.priceCents)}</p>
      <p className="item-meta">
        {categoryLabel(item.category)}
        <span className="item-meta-date"> · Added {formatAddedDate(item.createdAt)}</span>
      </p>
      <WaitRow item={item} now={now} onDecide={onDecide} />
      {isFeatured && <GoalProgress goal={item} passedCents={passedCents} />}

      <div className="item-actions">
        {hostname && (
          <a
            className="item-store-link"
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${item.name} at ${hostname} (opens in new tab)`}
          >
            <span className="item-store-name">{hostname}</span>
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        )}
        <IconButton
          label={`Edit ${item.name}`}
          tooltip="Edit"
          icon={<Pencil size={16} aria-hidden="true" />}
          variant="ghost"
          className="item-action-button"
          onClick={(event) => onEdit(item, event.currentTarget)}
        />
        <IconButton
          label={`Delete ${item.name}`}
          tooltip="Delete"
          icon={<Trash2 size={16} aria-hidden="true" />}
          variant="ghost"
          className="item-action-button"
          onClick={(event) => onDelete(item, event.currentTarget)}
        />
      </div>
    </article>
  )
}
