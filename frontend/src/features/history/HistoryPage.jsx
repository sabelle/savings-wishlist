import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Spinner } from '@astryxdesign/core/Spinner'
import { useToast } from '@astryxdesign/core/Toast'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import NotebookPen from 'lucide-react/icons/notebook-pen'
import RotateCw from 'lucide-react/icons/rotate-cw'
import Undo2 from 'lucide-react/icons/undo-2'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { categoryLabel } from '../categories/categoryLabel.js'
import { ItemImage } from '../items/ItemCard.jsx'
import { decisionTotals } from '../items/decisions.js'
import { formatAddedDate, formatAmount } from '../items/itemFormat.js'
import { listDecided, moveBackItem } from '../items/itemsApi.js'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'passed', label: 'Passed on' },
  { value: 'purchased', label: 'Bought' },
]

function itemsWord(count) {
  return count === 1 ? 'item' : 'items'
}

function HistoryRow({ item, isMoving, onMoveBack }) {
  const [hasImageFailed, setHasImageFailed] = useState(false)
  const isPassed = item.status === 'passed'

  return (
    <li className="history-row">
      <ItemImage
        src={hasImageFailed ? null : item.imageUrl}
        name={item.name}
        onError={() => setHasImageFailed(true)}
      />
      <div className="history-row-main">
        <h2 className="item-name">{item.name}</h2>
        <p className="item-meta">
          {categoryLabel(item.category)} · {isPassed ? 'Passed on' : 'Bought'} {formatAddedDate(item.decidedAt)}
        </p>
      </div>
      <p className={isPassed ? 'history-row-amount is-passed' : 'history-row-amount'}>
        {formatAmount(item.decidedPriceCents)}
        <span className="history-row-kind">{isPassed ? 'passed on' : 'spent'}</span>
      </p>
      <Button
        label={`Move ${item.name} back to your wishlist`}
        variant="ghost"
        icon={<Undo2 size={16} aria-hidden="true" />}
        className="history-move-back"
        isLoading={isMoving}
        onClick={(event) => onMoveBack(item, event.currentTarget)}
      >
        Move back
      </Button>
    </li>
  )
}

// A record of every purchase decision: what, how much, and when, with the totals on top.
// "Move back" corrects an accidental decision (DESIGN.md: allow users to correct decisions).
export default function HistoryPage() {
  const [decided, setDecided] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [filter, setFilter] = useState('all')
  const [movingIds, setMovingIds] = useState(() => new Set())
  const firstFilterRef = useRef(null)
  const showToast = useToast()

  useEffect(() => {
    const controller = new AbortController()
    listDecided(controller.signal)
      .then((items) => {
        setDecided(items)
        setLoadState('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadState('error')
      })
    return () => controller.abort()
  }, [loadAttempt])

  function setMoving(id, isMoving) {
    setMovingIds((current) => {
      const next = new Set(current)
      if (isMoving) next.add(id)
      else next.delete(id)
      return next
    })
  }

  async function moveBack(item, button) {
    setMoving(item.id, true)
    try {
      await moveBackItem(item.id)
    } catch (error) {
      setMoving(item.id, false)
      showToast({ body: `Couldn't move that back. ${error.message}`, type: 'error' })
      return
    }

    // The row is about to disappear, so move focus to the next row (or the filters).
    const row = button.closest('li')
    const neighbor = row.nextElementSibling ?? row.previousElementSibling
    ;(neighbor?.querySelector('button') ?? firstFilterRef.current)?.focus()

    setMoving(item.id, false)
    setDecided((current) => current.filter((other) => other.id !== item.id))
    showToast({ body: `“${item.name}” is back on your wishlist.`, autoHideDuration: 6000 })
  }

  const { passed, purchased, passedCents, spentCents } = decisionTotals(decided)
  const counts = { all: decided.length, passed: passed.length, purchased: purchased.length }
  const visible = filter === 'all' ? decided : decided.filter((item) => item.status === filter)

  let content
  if (loadState === 'loading') {
    content = <Spinner label="Loading your history…" size="sm" />
  } else if (loadState === 'error') {
    content = (
      <div className="error-retry">
        <Banner status="error" title="Couldn't load your history." role="alert" />
        <Button
          label="Try again"
          icon={<RotateCw size={16} aria-hidden="true" />}
          onClick={() => {
            setLoadState('loading')
            setLoadAttempt((attempt) => attempt + 1)
          }}
        />
      </div>
    )
  } else {
    content = (
      <>
        <section className="history-totals" aria-label="Totals">
          <dl className="history-totals-list">
            <div className="history-total is-passed">
              <dt>Passed-on value</dt>
              <dd className="history-total-value">{formatAmount(passedCents)}</dd>
              <dd className="history-total-note">{passed.length} {itemsWord(passed.length)} passed on</dd>
            </div>
            <div className="history-total">
              <dt>Spent</dt>
              <dd className="history-total-value">{formatAmount(spentCents)}</dd>
              <dd className="history-total-note">{purchased.length} {itemsWord(purchased.length)} bought</dd>
            </div>
          </dl>
          <p className="goal-progress-note">
            Passed-on value is based on the listed prices of items you decided not to buy.
            It isn&apos;t actual savings.
          </p>
        </section>

        {decided.length === 0 ? (
          <div className="wishlist-empty">
            <NotebookPen size={19} strokeWidth={1.7} aria-hidden="true" />
            <div>
              <p className="wishlist-empty-title">No decisions yet.</p>
              <p>
                When an item&apos;s wait is over, decide if it&apos;s worth it on your{' '}
                <Link to="/" className="text-link">wishlist</Link>. Your decisions show up here.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="item-toolbar">
              <div className="category-tabs" role="group" aria-label="Filter decisions">
                {FILTERS.map(({ value, label }, index) => (
                  <button
                    key={value}
                    ref={index === 0 ? firstFilterRef : undefined}
                    type="button"
                    className="category-tab"
                    aria-pressed={filter === value}
                    onClick={() => setFilter(value)}
                  >
                    {label} <span className="category-tab-count">{counts[value]}</span>
                  </button>
                ))}
              </div>
            </div>
            <VisuallyHidden as="p" aria-live="polite">
              Showing {visible.length} {itemsWord(visible.length)}.
            </VisuallyHidden>
            {visible.length === 0 ? (
              <p className="history-empty-filter">
                {filter === 'passed' ? 'Nothing passed on yet.' : 'No purchases recorded yet.'}
              </p>
            ) : (
              <ul className="history-list">
                {visible.map((item) => (
                  <HistoryRow
                    key={item.id}
                    item={item}
                    isMoving={movingIds.has(item.id)}
                    onMoveBack={moveBack}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </>
    )
  }

  return (
    <>
      <header className="wishlist-header">
        <div>
          <h1 className="page-title wishlist-title">My <em>history</em></h1>
          {loadState === 'ready' && (
            <p className="wishlist-count">
              {decided.length} {decided.length === 1 ? 'decision' : 'decisions'}
            </p>
          )}
        </div>
      </header>
      {content}
    </>
  )
}
