import Headphones from 'lucide-react/icons/headphones'
import House from 'lucide-react/icons/house'
import Shirt from 'lucide-react/icons/shirt'
import Tag from 'lucide-react/icons/tag'
import { useState } from 'react'

const categoryIcons = { clothes: Shirt, tech: Headphones, home: House, other: Tag }

// Product image when there is one; otherwise a category mark so rows stay recognizable.
export default function ItemThumb({ item, size = 'md' }) {
  const [imageFailed, setImageFailed] = useState(false)
  const Icon = categoryIcons[item.category] ?? Tag

  return (
    <span className={`item-thumb item-thumb-${size}`} data-category={item.category}>
      {item.imageUrl && !imageFailed ? (
        <img src={item.imageUrl} alt="" loading="lazy" onError={() => setImageFailed(true)} />
      ) : (
        <Icon size={size === 'sm' ? 18 : 22} strokeWidth={1.6} aria-hidden="true" />
      )}
    </span>
  )
}
