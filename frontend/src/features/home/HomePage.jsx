import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Spinner } from '@astryxdesign/core/Spinner'
import { Tab, TabList } from '@astryxdesign/core/TabList'
import { useToast } from '@astryxdesign/core/Toast'
import Clock from 'lucide-react/icons/clock'
import Plus from 'lucide-react/icons/plus'
import { useState } from 'react'
import AddItemDialog from '../wishlist/AddItemDialog.jsx'
import ConsideringList from '../wishlist/ConsideringList.jsx'
import DecidedList from '../wishlist/DecidedList.jsx'
import DecisionDialog from '../wishlist/DecisionDialog.jsx'
import WishlistSummary from '../wishlist/WishlistSummary.jsx'
import { formatMoney, goalPercent, summarize } from '../wishlist/itemMath.js'
import { useItems, useNow } from '../wishlist/useItems.js'
import '../wishlist/wishlist.css'

export default function HomePage() {
  const { items, loadError, retry, add, decide, moveBack } = useItems()
  const now = useNow()
  const showToast = useToast()
  const [tab, setTab] = useState('considering')
  const [decidingId, setDecidingId] = useState(null)
  const [isAdding, setIsAdding] = useState(false)

  if (loadError) {
    return (
      <div className="session-error">
        <Banner status="error" title={loadError} role="alert" />
        <Button label="Try again" variant="primary" onClick={retry} />
      </div>
    )
  }
  if (!items) {
    return <Spinner label="Loading your wishlist…" size="sm" />
  }

  const summary = summarize(items, now)
  const deciding = summary.considering.find((item) => item.id === decidingId)
  const readyCount = summary.ready.length

  async function undo(item, dismiss) {
    dismiss()
    try {
      await moveBack(item.id)
    } catch (error) {
      showToast({ body: error.message, type: 'error' })
    }
  }

  async function handleDecide(item, decision, days) {
    const updated = await decide(item.id, decision, days)
    setDecidingId(null)

    let body
    if (decision === 'passed') {
      const after = summarize(items.map((other) => (other.id === updated.id ? updated : other)), now)
      const percent = goalPercent(after.earnedCents, after.topGoal)
      let goalNote = ''
      if (item.id === summary.topGoal?.id && after.topGoal) goalNote = ` ${after.topGoal.name} is your new goal.`
      else if (percent !== null && percent >= 100) goalNote = ' That reaches your goal item’s price.'
      else if (percent !== null) goalNote = ` You're ${percent}% of the way to your goal.`
      body = `Girl math! You just earned ${formatMoney(updated.decidedPriceCents)}.${goalNote}`
    } else if (decision === 'purchased') {
      body = `${item.name} moved to Purchased. ${formatMoney(updated.decidedPriceCents)} added to your total spent.`
    } else {
      showToast({ body: `Okay, ${days} more days to think about ${item.name}.` })
      return
    }

    const dismiss = showToast({
      body,
      autoHideDuration: 8000,
      endContent: <Button label="Undo" variant="ghost" size="sm" onClick={() => undo(updated, dismiss)} />,
    })
  }

  async function handleMoveBack(item) {
    await moveBack(item.id)
    showToast({ body: `${item.name} is back on your wishlist.` })
  }

  const tabs = [
    { value: 'considering', label: `Considering (${summary.considering.length})` },
    { value: 'purchased', label: `Purchased (${summary.purchased.length})` },
    { value: 'passed', label: `Passed (${summary.passed.length})` },
  ]

  return (
    <>
      <header className="wishlist-header">
        <div>
          <h1 className="page-title wishlist-title">My <em>wishlist</em></h1>
          <p className="wishlist-lede">Every item waits before you decide. Passing on one counts as money earned.</p>
        </div>
        <Button label="Add item" variant="primary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => setIsAdding(true)} />
      </header>

      <WishlistSummary summary={summary} />

      {readyCount > 0 && (
        <div className="ready-banner" role="status">
          <Clock size={18} aria-hidden="true" />
          <p>
            <strong>{readyCount === 1 ? '1 item is' : `${readyCount} items are`} ready for a decision.</strong>{' '}
            {readyCount === 1 ? 'Its waiting period is over.' : 'Their waiting periods are over.'}
          </p>
          <Button
            label="Review now"
            variant="secondary"
            size="sm"
            onClick={() => {
              setTab('considering')
              setDecidingId(summary.ready[0].id)
            }}
          />
        </div>
      )}

      <TabList value={tab} onChange={setTab} role="tablist" hasDivider>
        {tabs.map(({ value, label }) => (
          <Tab key={value} value={value} label={label} panelId={`wishlist-panel-${value}`} />
        ))}
      </TabList>

      <div id={`wishlist-panel-${tab}`} role="tabpanel" aria-label={tabs.find((t) => t.value === tab).label} className="wishlist-panel">
        {tab === 'considering' && (
          <ConsideringList
            items={summary.considering}
            ready={summary.ready}
            topGoal={summary.topGoal}
            now={now}
            onDecide={(item) => setDecidingId(item.id)}
          />
        )}
        {tab === 'purchased' && <DecidedList kind="purchased" items={summary.purchased} now={now} onMoveBack={handleMoveBack} />}
        {tab === 'passed' && <DecidedList kind="passed" items={summary.passed} now={now} onMoveBack={handleMoveBack} />}
      </div>

      {deciding && (
        <DecisionDialog
          key={deciding.id}
          item={deciding}
          rank={summary.considering.indexOf(deciding) + 1}
          summary={summary}
          now={now}
          onClose={() => setDecidingId(null)}
          onDecide={handleDecide}
        />
      )}
      {isAdding && <AddItemDialog onClose={() => setIsAdding(false)} onAdd={add} />}
    </>
  )
}
