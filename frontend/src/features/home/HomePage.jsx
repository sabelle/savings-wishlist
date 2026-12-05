import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Spinner } from '@astryxdesign/core/Spinner'
import { useToast } from '@astryxdesign/core/Toast'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import Bookmark from 'lucide-react/icons/bookmark'
import Clock from 'lucide-react/icons/clock'
import Plus from 'lucide-react/icons/plus'
import RotateCw from 'lucide-react/icons/rotate-cw'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import DecisionDialog from '../items/DecisionDialog.jsx'
import ItemCard from '../items/ItemCard.jsx'
import ItemForm from '../items/ItemForm.jsx'
import ItemToolbar from '../items/ItemToolbar.jsx'
import RankDialog from '../items/RankDialog.jsx'
import { categoryLabel } from '../categories/categoryLabel.js'
import { decisionTotals, goalPercent, waitInfo, wishlistValue } from '../items/decisions.js'
import { formatAmount } from '../items/itemFormat.js'
import {
  createItem,
  decideItem,
  deleteItem,
  listDecided,
  listItems,
  moveBackItem,
  restoreItem,
  saveOrder,
  updateItem,
} from '../items/itemsApi.js'
import { useNow } from '../items/useNow.js'

// How long toasts stay up. Keep in sync with the toast timer bar animation in index.css.
const TOAST_DURATION_MS = 6000

function newestFirst(a, b) {
  return new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id
}

// Ranking order: position 1 is the top. Ties (rare) go to the older item.
function byRank(a, b) {
  return a.position - b.position || a.id - b.id
}

const SORT_OPTIONS = [
  { value: 'rank', label: 'Ranking (default)', compare: byRank },
  { value: 'newest', label: 'Newest first', compare: newestFirst },
  { value: 'oldest', label: 'Oldest first', compare: (a, b) => newestFirst(b, a) },
  { value: 'price-low', label: 'Price: low to high', compare: (a, b) => a.priceCents - b.priceCents },
  { value: 'price-high', label: 'Price: high to low', compare: (a, b) => b.priceCents - a.priceCents },
  { value: 'name', label: 'Name A–Z', compare: (a, b) => a.name.localeCompare(b.name) },
]

function itemsWord(count) {
  return count === 1 ? 'item' : 'items'
}

// The first button or link in the card next to the given element's card, for moving focus
// before that card disappears. null when there is no other card.
function neighborCardControl(element) {
  const card = element?.closest('li')
  const neighbor = card?.nextElementSibling ?? card?.previousElementSibling
  return neighbor?.querySelector('a, button') ?? null
}

const ALL_CATEGORIES = Symbol('all categories')

function countByCategory(items) {
  const counts = new Map()
  for (const { category } of items) counts.set(category, (counts.get(category) ?? 0) + 1)
  return Array.from(counts, ([category, count]) => ({ category, count }))
    .sort((a, b) => categoryLabel(a.category).localeCompare(categoryLabel(b.category)))
}

export default function HomePage() {
  // Always in rank order: the server sends items by position, new items go at the end,
  // and putItemBack sorts by rank. So items[0] is the goal and an item's rank is its index + 1.
  const [items, setItems] = useState([])
  // Bought and passed-on items. The wishlist only needs them for the passed-on value.
  const [decided, setDecided] = useState([])
  // The item in the decision dialog, or null when it is closed.
  const [decisionItem, setDecisionItem] = useState(null)
  // The button that opened the decision dialog, and where focus goes if that button is gone.
  const decisionOpenerRef = useRef(null)
  const decisionFocusFallbackRef = useRef(null)
  const now = useNow()
  const [loadState, setLoadState] = useState('loading')
  const [loadAttempt, setLoadAttempt] = useState(0)
  // null when the form is closed, {} when adding, or the item being edited.
  const [formItem, setFormItem] = useState(null)
  const [highlightedId, setHighlightedId] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES)
  const [sortOrder, setSortOrder] = useState('rank')
  // The button that opened the form, so focus can go back to it when the form closes.
  const formOpenerRef = useRef(null)
  const [isRankOpen, setIsRankOpen] = useState(false)
  // The Rank items button, so focus can go back to it when the dialog closes.
  const rankOpenerRef = useRef(null)
  const addButtonRef = useRef(null)
  // Closes the one open Undo toast. Only the latest change can be undone: adding an item,
  // deleting one, deciding on one, or saving a ranking closes the previous Undo toast, because undoing an
  // older change after a newer one would undo the wrong thing.
  const closeUndoToastRef = useRef(null)
  const showToast = useToast()

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([listItems(controller.signal), listDecided(controller.signal)])
      .then(([items, decided]) => {
        setItems(items)
        setDecided(decided)
        setLoadState('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadState('error')
      })

    return () => controller.abort()
  }, [loadAttempt])

  useEffect(() => {
    // preventScroll keeps the page on a just-saved card that scrolled into view.
    if (formItem === null) formOpenerRef.current?.focus({ preventScroll: true })
  }, [formItem])

  // Leaving the wishlist (for example signing out) closes the Undo toast, so it doesn't linger.
  useEffect(() => {
    const closeUndoToast = closeUndoToastRef
    return () => closeUndoToast.current?.()
  }, [])

  // Shows a toast with an Undo button for the latest change (a delete, a decision, or a ranking save),
  // closing the previous one. Returns its close function.
  function showLatestUndo(message, onUndo) {
    closeUndoToastRef.current?.()
    const dismissToast = showToast({
      body: message,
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
    })
    closeUndoToastRef.current = dismissToast
    return dismissToast
  }

  useEffect(() => {
    // preventScroll keeps the page on the goal card, which scrolls into view when it changes.
    if (!isRankOpen) rankOpenerRef.current?.focus({ preventScroll: true })
  }, [isRankOpen])

  // When the decision dialog closes, focus goes back to the button that opened it. A bought or
  // passed item's card is gone, so focus goes to the next card instead (or Add item).
  useEffect(() => {
    if (decisionItem !== null) return
    const opener = decisionOpenerRef.current
    const target = [opener, decisionFocusFallbackRef.current, addButtonRef.current]
      .find((element) => element?.isConnected)
    target?.focus({ preventScroll: true })
    decisionOpenerRef.current = null
    decisionFocusFallbackRef.current = null
  }, [decisionItem])

  function openDecision(item, opener) {
    decisionOpenerRef.current = opener
    setDecisionItem(item)
  }

  // Saves a decision from the dialog. If it fails, the error goes back to the dialog.
  async function decide(item, decision, days) {
    const saved = await decideItem(item.id, decision, days)

    if (decision === 'wait') {
      setItems((current) => current.map((other) => (other.id === saved.id ? saved : other)))
      setDecisionItem(null)
      showToast({
        body: `Okay. ${days} more days to think about “${item.name}”.`,
        autoHideDuration: TOAST_DURATION_MS,
      })
      return
    }

    // Bought or passed: the item leaves the wishlist and the ranking.
    const [goal] = items
    const remaining = items.filter((other) => other.id !== item.id)
    const goalAfter = remaining[0]
    const isNewGoal = goal.id === item.id && goalAfter

    decisionFocusFallbackRef.current = neighborCardControl(decisionOpenerRef.current)
    removeFromList(item)
    setDecided((current) => [saved, ...current])
    setDecisionItem(null)
    if (isNewGoal) setHighlightedId(goalAfter.id)

    const amount = formatAmount(saved.decidedPriceCents)
    let message
    if (decision === 'passed') {
      message = `Passed on “${item.name}”. ${amount} added to your passed-on value.`
      const percent = goalPercent(passedCents + saved.decidedPriceCents, goalAfter)
      if (isNewGoal) message += ` Your new goal is ${goalAfter.name}.`
      else if (percent !== null) message += percent >= 100 ? ' That reaches your goal’s price.' : ` That’s ${percent}% of your goal.`
    } else {
      message = `Marked “${item.name}” as bought. ${amount} added to your spending.`
      if (isNewGoal) message += ` Your new goal is ${goalAfter.name}.`
    }

    showLatestUndo(message, () => undoDecision(saved))
  }

  // Puts a bought or passed item back on the wishlist, in its old place.
  function undoDecision(item) {
    moveBackItem(item.id).then(
      (restored) => {
        setDecided((current) => current.filter((other) => other.id !== restored.id))
        putItemBack(restored)
        setHighlightedId(restored.id)
      },
      () => showToast({ body: "Couldn't undo that. Try again.", type: 'error' }),
    )
  }

  function openRanking(opener) {
    rankOpenerRef.current = opener
    setIsRankOpen(true)
  }

  // Saves a new ranking from the dialog. If it fails, the error goes back to the dialog,
  // which stays open with the user's order.
  async function saveRanking(ids) {
    const previousIds = items.map((item) => item.id)
    const saved = await saveOrder(ids)
    setItems(saved)
    setIsRankOpen(false)

    const newGoal = saved[0]
    const isNewGoal = newGoal.id !== previousIds[0]
    if (isNewGoal) setHighlightedId(newGoal.id)

    showLatestUndo(
      isNewGoal ? `Ranking saved. Your new goal is ${newGoal.name}.` : 'Ranking saved.',
      () => undoRanking(previousIds, newGoal.id),
    )
  }

  // Puts the ranking back the way it was before the last save. savedGoalId is the goal
  // that save set, so the goal card glows if Undo changes it back.
  function undoRanking(previousIds, savedGoalId) {
    saveOrder(previousIds).then(
      (restored) => {
        setItems(restored)
        if (restored[0].id !== savedGoalId) setHighlightedId(restored[0].id)
        showToast({ body: 'Ranking restored.', autoHideDuration: TOAST_DURATION_MS })
      },
      () => showToast({ body: "Couldn't undo that. Try again.", type: 'error' }),
    )
  }

  // Loads the latest items, for when the ranking changed somewhere else (a 409 on save).
  async function reloadItems() {
    const fresh = await listItems()
    setItems(fresh)
    return fresh
  }

  function openForm(item, opener) {
    formOpenerRef.current = opener
    setFormItem(item)
  }

  // Adds the item back to the list. Does nothing if it is already there.
  function putItemBack(item) {
    setItems((current) => current.some((other) => other.id === item.id)
      ? current
      : [...current, item].sort(byRank))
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

    // Deleting the goal makes the next item the goal, so say which one.
    const [goal, nextGoal] = items
    const message = goal.id === item.id && nextGoal
      ? `Deleted “${item.name}”. Your new goal is ${nextGoal.name}.`
      : `Deleted “${item.name}”.`

    removeFromList(item)
    const deleted = deleteItem(item.id)

    const dismissToast = showLatestUndo(message, () => undoDelete(item, deleted))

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
      // New items go to the bottom of the ranking.
      : [...current, saved])
    setFormItem(null)
    setHighlightedId(saved.id)
    // A new item ends any earlier Undo (see closeUndoToastRef).
    if (!isEditing) closeUndoToastRef.current?.()
    // If a category tab would hide the saved item, switch to its category so it stays in view.
    if (activeCategory !== ALL_CATEGORIES && saved.category !== activeCategory) setCategoryFilter(saved.category)
    showToast({
      body: isEditing ? 'Changes saved.' : 'Added to your wishlist.',
      autoHideDuration: TOAST_DURATION_MS,
    })
  }

  const { passedCents } = decisionTotals(decided)
  // Ready items in rank order, for the "ready to decide" note.
  const readyItems = items.filter((item) => waitInfo(item, now).isReady)
  const categoryCounts = countByCategory(items)
  // If the chosen category has no items left, show everything.
  const activeCategory = categoryCounts.some(({ category }) => category === categoryFilter)
    ? categoryFilter
    : ALL_CATEGORIES
  // Each item's overall rank (1 is the top). Cards show it even when filtered or sorted another way.
  const rankById = new Map(items.map((item, index) => [item.id, index + 1]))
  // The goal (rank 1) gets the big full-width card, but only in the full ranking view.
  // Under a filter or another sort it is a normal card that keeps its "★ 1" rank tab.
  const isRankingView = sortOrder === 'rank' && activeCategory === ALL_CATEGORIES
  const { compare } = SORT_OPTIONS.find((option) => option.value === sortOrder)
  const visibleItems = items
    .filter((item) => activeCategory === ALL_CATEGORIES || item.category === activeCategory)
    .sort(compare)
  const itemWord = itemsWord(visibleItems.length)
  const filterMessage = activeCategory === ALL_CATEGORIES
    ? `Showing all ${visibleItems.length} ${itemWord}.`
    : `Showing ${visibleItems.length} ${categoryLabel(activeCategory)} ${itemWord}.`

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
    // With only decided items left there is no goal, but the decisions are kept in History.
    content = (
      <div className="wishlist-empty">
        <Bookmark size={19} strokeWidth={1.7} aria-hidden="true" />
        {decided.length === 0 ? (
          <div>
            <p className="wishlist-empty-title">Nothing here yet.</p>
            <p>Add your first item to set a goal.</p>
          </div>
        ) : (
          <div>
            <p className="wishlist-empty-title">No goal yet.</p>
            <p>
              Add something you want to work toward. Your decisions are in{' '}
              <Link to="/history" className="text-link">History</Link>.
            </p>
          </div>
        )}
      </div>
    )
  } else {
    content = (
      <>
        {readyItems.length > 0 && (
          <div className="ready-note">
            <Clock size={18} aria-hidden="true" />
            <p>
              <strong>
                {readyItems.length === 1
                  ? `“${readyItems[0].name}” is ready for a decision.`
                  : `${readyItems.length} items are ready for a decision.`}
              </strong>{' '}
              {readyItems.length === 1 ? 'Its wait is over.' : 'Their waits are over.'}
            </p>
            <Button
              label={readyItems.length === 1 ? 'Decide now' : 'Start with the top one'}
              variant="secondary"
              onClick={(event) => openDecision(readyItems[0], event.currentTarget)}
            />
          </div>
        )}
        <ItemToolbar
          totalCount={items.length}
          categoryCounts={categoryCounts}
          activeCategory={activeCategory}
          allCategoriesValue={ALL_CATEGORIES}
          onCategoryChange={(category) => {
            setCategoryFilter(category)
            // A glow for a card the old tab hid would otherwise play (and scroll) much later.
            setHighlightedId(null)
          }}
          sortOptions={SORT_OPTIONS}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          onRank={items.length >= 2 ? openRanking : undefined}
        />
        <VisuallyHidden as="p" aria-live="polite">{filterMessage}</VisuallyHidden>
        <ul className="item-grid">
          {visibleItems.map((item) => {
            const rank = rankById.get(item.id)
            const isFeatured = isRankingView && rank === 1
            return (
              <li key={item.id} className={isFeatured ? 'is-featured' : undefined}>
                <ItemCard
                  item={item}
                  rank={rank}
                  rankTotal={items.length}
                  isFeatured={isFeatured}
                  isHighlighted={item.id === highlightedId}
                  now={now}
                  passedCents={passedCents}
                  onHighlightEnd={() => setHighlightedId(null)}
                  onEdit={openForm}
                  onDelete={deleteWithUndo}
                  onDecide={openDecision}
                />
                {/* Labels the rest of the list. Hidden from screen readers, which hear each rank. */}
                {isFeatured && visibleItems.length > 1 && (
                  <p className="up-next-label" aria-hidden="true">Up next</p>
                )}
              </li>
            )
          })}
        </ul>
      </>
    )
  }

  return (
    <>
      <VisuallyHidden as="h1">Wishlist</VisuallyHidden>
      {loadState === 'ready' && (
        <header className="wishlist-header">
          <p className="wishlist-count">
            {items.length} {itemsWord(items.length)}
            {items.length > 0 && ` · ${formatAmount(wishlistValue(items))} in total`}
          </p>
          <Button
            ref={addButtonRef}
            label="Add item"
            variant="primary"
            size="lg"
            icon={<Plus size={18} aria-hidden="true" />}
            onClick={() => openForm({}, addButtonRef.current)}
          />
        </header>
      )}
      {content}

      {isRankOpen && (
        <RankDialog
          items={items}
          onSave={saveRanking}
          onReload={reloadItems}
          onClose={() => setIsRankOpen(false)}
        />
      )}

      {decisionItem && (
        <DecisionDialog
          key={decisionItem.id}
          item={decisionItem}
          items={items}
          passedCents={passedCents}
          now={now}
          onDecide={decide}
          onClose={() => setDecisionItem(null)}
        />
      )}

      {formItem && (
        <ItemForm item={formItem} onSave={saveItem} onClose={() => setFormItem(null)} />
      )}
    </>
  )
}
