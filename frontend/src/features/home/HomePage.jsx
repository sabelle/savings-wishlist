import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Spinner } from '@astryxdesign/core/Spinner'
import { useToast } from '@astryxdesign/core/Toast'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import Bookmark from 'lucide-react/icons/bookmark'
import Plus from 'lucide-react/icons/plus'
import RotateCw from 'lucide-react/icons/rotate-cw'
import { useEffect, useRef, useState } from 'react'
import ItemCard from '../items/ItemCard.jsx'
import ItemForm from '../items/ItemForm.jsx'
import ItemToolbar from '../items/ItemToolbar.jsx'
import { CATEGORIES } from '../items/categories.js'
import { createItem, deleteItem, listItems, restoreItem, updateItem } from '../items/itemsApi.js'

// How long toasts stay up. Keep in sync with the toast timer bar animation in index.css.
const TOAST_DURATION_MS = 6000

function newestFirst(a, b) {
  return new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first', compare: newestFirst },
  { value: 'oldest', label: 'Oldest first', compare: (a, b) => newestFirst(b, a) },
  { value: 'price-low', label: 'Price: low to high', compare: (a, b) => a.priceCents - b.priceCents },
  { value: 'price-high', label: 'Price: high to low', compare: (a, b) => b.priceCents - a.priceCents },
  { value: 'name', label: 'Name A–Z', compare: (a, b) => a.name.localeCompare(b.name) },
]

// Shows the "Deleted" toast with an Undo button and returns the function that closes it.
function showUndoToast(showToast, item, { onUndo, onHide }) {
  let dismissToast = null
  dismissToast = showToast({
    body: `Deleted “${item.name}”.`,
    autoHideDuration: TOAST_DURATION_MS,
    endContent: (
      <Button
        label="Undo"
        variant="ghost"
        className="toast-undo"
        onClick={() => {
          dismissToast()
          onUndo()
        }}
      />
    ),
    onHide,
  })
  return dismissToast
}

function itemsWord(count) {
  return count === 1 ? 'item' : 'items'
}

function countByCategory(items) {
  return CATEGORIES
    .map((category) => ({ category, count: items.filter((item) => item.category === category).length }))
    .filter(({ count }) => count > 0)
}

export default function HomePage() {
  const [items, setItems] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [loadAttempt, setLoadAttempt] = useState(0)
  // null when the form is closed, {} when adding, or the item being edited.
  const [formItem, setFormItem] = useState(null)
  const [highlightedId, setHighlightedId] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')
  // The button that opened the form, so focus can go back to it when the form closes.
  const formOpenerRef = useRef(null)
  const addButtonRef = useRef(null)
  // Close functions for open undo toasts by item id, so they can be closed when this page closes.
  const undoToastsRef = useRef(new Map())
  const showToast = useToast()

  useEffect(() => {
    const controller = new AbortController()

    listItems(controller.signal)
      .then((items) => {
        setItems(items)
        setLoadState('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadState('error')
      })

    return () => controller.abort()
  }, [loadAttempt])

  useEffect(() => {
    if (formItem === null) formOpenerRef.current?.focus()
  }, [formItem])

  // Leaving the wishlist (for example signing out) closes undo toasts, so none linger on other pages.
  useEffect(() => {
    const undoToasts = undoToastsRef.current
    return () => undoToasts.forEach((dismissToast) => dismissToast())
  }, [])

  function openForm(item, opener) {
    formOpenerRef.current = opener
    setFormItem(item)
  }

  // Adds the item back to the list. Does nothing if it is already there.
  function putItemBack(item) {
    setItems((current) => current.some((other) => other.id === item.id)
      ? current
      : [...current, item].sort(newestFirst))
  }

  function removeFromList(item) {
    setItems((current) => current.filter((other) => other.id !== item.id))
  }

  // The delete is sent right away, so reloading or signing out can't bring the item back.
  // Undo restores it on the server with the same id and date added.
  function deleteWithUndo(item, deleteButton) {
    // The delete button is about to disappear, so move keyboard focus to the next card
    // (or the previous one, or Add item when it was the last card).
    const card = deleteButton.closest('li')
    const neighbor = card.nextElementSibling ?? card.previousElementSibling
    const nextFocus = neighbor?.querySelector('a, button') ?? addButtonRef.current
    nextFocus?.focus()

    removeFromList(item)
    const deleted = deleteItem(item.id)

    const dismissToast = showUndoToast(showToast, item, {
      onUndo: () => undoDelete(item, deleted),
      onHide: () => undoToastsRef.current.delete(item.id),
    })
    undoToastsRef.current.set(item.id, dismissToast)

    deleted.catch(() => {
      dismissToast()
      putItemBack(item)
      showToast({ body: "Couldn't delete that. Try again.", type: 'error' })
    })
  }

  function undoDelete(item, deleted) {
    putItemBack(item)
    // Wait for the delete to finish first, so the restore can't arrive before it.
    deleted.then(
      () => restoreItem(item.id).catch(() => {
        removeFromList(item)
        showToast({ body: "Couldn't undo that delete.", type: 'error' })
      }),
      // The delete failed, so the item was never removed. deleteWithUndo already handled it.
      () => {},
    )
  }

  function retryLoading() {
    setLoadState('loading')
    setLoadAttempt((attempt) => attempt + 1)
  }

  async function saveItem(values) {
    const isEditing = formItem.id !== undefined
    const saved = isEditing ? await updateItem(formItem.id, values) : await createItem(values)

    setItems((current) => isEditing
      ? current.map((item) => (item.id === saved.id ? saved : item))
      : [saved, ...current])
    setFormItem(null)
    setHighlightedId(saved.id)
    // If a category tab would hide the saved item, switch to its category so it stays in view.
    if (activeCategory !== 'All' && saved.category !== activeCategory) setCategoryFilter(saved.category)
    showToast({
      body: isEditing ? 'Changes saved.' : 'Added to your wishlist.',
      autoHideDuration: TOAST_DURATION_MS,
    })
  }

  const categoryCounts = countByCategory(items)
  // If the chosen category has no items left, show everything.
  const activeCategory = categoryCounts.some(({ category }) => category === categoryFilter)
    ? categoryFilter
    : 'All'
  const { compare } = SORT_OPTIONS.find((option) => option.value === sortOrder)
  const visibleItems = items
    .filter((item) => activeCategory === 'All' || item.category === activeCategory)
    .sort(compare)
  const itemWord = itemsWord(visibleItems.length)
  const filterMessage = activeCategory === 'All'
    ? `Showing all ${visibleItems.length} ${itemWord}.`
    : `Showing ${visibleItems.length} ${activeCategory} ${itemWord}.`

  let content
  if (loadState === 'loading') {
    content = <Spinner label="Loading your wishlist…" size="sm" />
  } else if (loadState === 'error') {
    content = (
      <div className="error-retry">
        <Banner status="error" title="Couldn't load your wishlist." role="alert" />
        <Button
          label="Try again"
          icon={<RotateCw size={16} aria-hidden="true" />}
          onClick={retryLoading}
        />
      </div>
    )
  } else if (items.length === 0) {
    content = (
      <div className="wishlist-empty">
        <Bookmark size={19} strokeWidth={1.7} aria-hidden="true" />
        <div>
          <p className="wishlist-empty-title">Nothing here yet.</p>
          <p>Saw something you want? Save it here and decide later.</p>
        </div>
      </div>
    )
  } else {
    content = (
      <>
        <ItemToolbar
          totalCount={items.length}
          categoryCounts={categoryCounts}
          activeCategory={activeCategory}
          onCategoryChange={setCategoryFilter}
          sortOptions={SORT_OPTIONS}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
        />
        <VisuallyHidden as="p" aria-live="polite">{filterMessage}</VisuallyHidden>
        <ul className="item-grid">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <ItemCard
                item={item}
                isHighlighted={item.id === highlightedId}
                onHighlightEnd={() => setHighlightedId(null)}
                onEdit={openForm}
                onDelete={deleteWithUndo}
              />
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <>
      <header className="wishlist-header">
        <div>
          <h1 className="page-title wishlist-title">My <em>wishlist</em></h1>
          {loadState === 'ready' && (
            <p className="wishlist-count">{items.length} {itemsWord(items.length)}</p>
          )}
        </div>
        {loadState === 'ready' && (
          <Button
            ref={addButtonRef}
            label="Add item"
            variant="primary"
            size="lg"
            icon={<Plus size={18} aria-hidden="true" />}
            onClick={() => openForm({}, addButtonRef.current)}
          />
        )}
      </header>
      {content}

      {formItem && (
        <ItemForm item={formItem} onSave={saveItem} onClose={() => setFormItem(null)} />
      )}
    </>
  )
}
