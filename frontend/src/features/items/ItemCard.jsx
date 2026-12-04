import { IconButton } from '@astryxdesign/core/IconButton'
import ExternalLink from 'lucide-react/icons/external-link'
import Pencil from 'lucide-react/icons/pencil'
import Trash2 from 'lucide-react/icons/trash-2'
import { useState } from 'react'
import { formatAddedDate, formatPrice } from './itemFormat.js'

function getHostname(link) {
  return new URL(link).hostname.replace(/^www\./, '')
}

// The square product image, or the name's first letter when there is no image.
// Shared by the card and the form's live preview.
export function ItemImage({ src, name, onError }) {
  if (!src) {
    return (
      <div className="item-image item-image-placeholder" aria-hidden="true">
        {name.charAt(0).toUpperCase()}
      </div>
    )
  }

  return (
    <div className="item-image">
      <img src={src} alt="" loading="lazy" onError={onError} />
    </div>
  )
}

export default function ItemCard({ item, isHighlighted, onHighlightEnd, onEdit, onDelete }) {
  const [failedImageUrl, setFailedImageUrl] = useState(null)
  const hostname = item.link && getHostname(item.link)

  return (
    <article
      className={isHighlighted ? 'item-card is-highlighted' : 'item-card'}
      // Only the save glow ends the highlight. Tooltip and button animations bubble up here too.
      onAnimationEnd={(event) => event.animationName === 'item-saved' && onHighlightEnd()}
    >
      <ItemImage
        src={item.imageUrl === failedImageUrl ? null : item.imageUrl}
        name={item.name}
        onError={() => setFailedImageUrl(item.imageUrl)}
      />
      <h2 className="item-name">{item.name}</h2>
      <p className="item-price">{formatPrice(item.priceCents)}</p>
      <p className="item-meta">
        {item.category}
        <span className="item-meta-date"> · Added {formatAddedDate(item.createdAt)}</span>
      </p>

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
