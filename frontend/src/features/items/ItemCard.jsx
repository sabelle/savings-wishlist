import { Button } from '@astryxdesign/core/Button'
import { IconButton } from '@astryxdesign/core/IconButton'
import { InfoTip } from '@astryxdesign/core/InfoTip'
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

// The square product image, or the name's first letter when there is no image.
// Shared by the card and the form's live preview. children sit on top (the card's rank).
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

// The star that marks the goal. It sits with the rank number 1, on the card's rank tab and
// in the ranking dialog. Hidden from screen readers, which hear "my goal" in the item's heading.
// Its size and colors come from CSS (.goal-star).
export function GoalStar() {
  return <Star className="goal-star" strokeWidth={1.75} aria-hidden="true" />
}

// The waiting period and the way into the decision dialog. Before the wait is over it says
// how long is left and still lets the user decide early. After, it invites a decision.
// The button stays the same element in both states, so focus stays on it after "wait longer".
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

// isFeatured: show the goal as the big full-width card at the top of the ranking, with its progress.
// now: the current time, for the waiting period. passedCents: passed-on value, for goal progress.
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

  // A saved item can land off screen (new items go to the bottom), so bring it into view.
  // "nearest" does nothing when the card is already visible.
  useEffect(() => {
    if (!isHighlighted) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    cardRef.current?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [isHighlighted])

  return (
    <article
      ref={cardRef}
      className={className}
      // Only the save glow ends the highlight. Tooltip and button animations bubble up here too.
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
      {isFeatured && (
        <div className="goal-intro">
          {/* Screen readers already hear "my goal" in the item's heading. */}
          <p className="page-title goal-intro-title" aria-hidden="true">My <em>goal</em></p>
          {/* Tells new users the goal isn't fixed. The Rank items button only shows with 2+ items. */}
          <InfoTip
            label="About my goal"
            content={`Your #1 item is your goal. ${rankTotal > 1 ? 'Use Rank items to change it.' : 'Add more items to rank them.'}`}
          />
        </div>
      )}
      <h2 className="item-name">
        <VisuallyHidden>Rank {rank} of {rankTotal}{isGoal && ', my goal'}: </VisuallyHidden>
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
