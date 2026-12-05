import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Spinner } from '@astryxdesign/core/Spinner'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import ArrowRight from 'lucide-react/icons/arrow-right'
import RotateCw from 'lucide-react/icons/rotate-cw'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { decisionTotals, waitInfo, wishlistValue } from '../items/decisions.js'
import { formatAmount } from '../items/itemFormat.js'
import { listDecided, listItems } from '../items/itemsApi.js'
import { useNow } from '../items/useNow.js'
import PassedByCategory from './PassedByCategory.jsx'
import SummarySpending from './SummarySpending.jsx'
import SummaryTrend from './SummaryTrend.jsx'
import { totalsByCategory } from './categoryTotals.js'
import './summary.css'

function SummaryContent({ items, decided }) {
  const now = useNow()
  const { passed, passedCents, spentCents, passesByCategory, spendingByCategory } = useMemo(() => {
    const totals = decisionTotals(decided)
    return {
      ...totals,
      passesByCategory: totalsByCategory(totals.passed),
      spendingByCategory: totalsByCategory(totals.purchased),
    }
  }, [decided])
  const readyCount = items.filter((item) => waitInfo(item, now).isReady).length

  return (
    <>
      <div className="summary-highlight">
        <SummaryTrend passed={passed} passedCents={passedCents} />
        <PassedByCategory totals={passesByCategory} />
      </div>

      <div className="summary-details">
        <SummarySpending totals={spendingByCategory} spentCents={spentCents} />

        <section aria-labelledby="summary-wishlist-title">
          <h2 className="summary-section-title" id="summary-wishlist-title">At a glance</h2>
          <dl className="summary-receipt">
            <div><dt>Active wishlist value</dt><dd>{formatAmount(wishlistValue(items))}</dd></div>
            <div><dt>Spent on purchases</dt><dd>{formatAmount(spentCents)}</dd></div>
            <div><dt>Ready to reconsider</dt><dd>{readyCount}</dd></div>
          </dl>
          <Link to="/" className="summary-link text-link">
            {readyCount > 0 ? 'Review wishlist' : 'View wishlist'} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  )
}

export default function SummaryPage() {
  const [data, setData] = useState(null)
  const [hasError, setHasError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([listItems(controller.signal), listDecided(controller.signal)])
      .then(([items, decided]) => {
        if (!controller.signal.aborted) setData({ items, decided })
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true)
      })
    return () => controller.abort()
  }, [loadAttempt])

  return (
    <>
      <VisuallyHidden as="h1">Summary</VisuallyHidden>
      {hasError ? (
        <div className="error-retry">
          <Banner status="error" title="Couldn't load your summary." role="alert" />
          <Button
            label="Try again"
            icon={<RotateCw size={16} aria-hidden="true" />}
            onClick={() => {
              setHasError(false)
              setLoadAttempt((attempt) => attempt + 1)
            }}
          />
        </div>
      ) : data ? (
        <SummaryContent {...data} />
      ) : (
        <Spinner label="Loading your summary…" size="sm" />
      )}
    </>
  )
}
