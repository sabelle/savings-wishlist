import { createReorderable } from '@astryxdesign/core'
import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { useAnnounce, useMediaQuery } from '@astryxdesign/core/hooks'
import { IconButton } from '@astryxdesign/core/IconButton'
import { List, ListItem } from '@astryxdesign/core/List'
import { useTooltip } from '@astryxdesign/core/Tooltip'
import ArrowUpToLine from 'lucide-react/icons/arrow-up-to-line'
import { useEffect, useMemo, useRef, useState } from 'react'
import { GoalStar, ItemImage } from './ItemCard.jsx'
import { formatPrice } from './itemFormat.js'

// Returns ids with id moved to index `to`.
function moveId(ids, id, to) {
  const rest = ids.filter((other) => other !== id)
  rest.splice(to, 0, id)
  return rest
}

// The row's drag handle (≡). Astryx makes it the last button in the row.
function findHandle(row) {
  const buttons = row?.querySelectorAll('button')
  return buttons?.[buttons.length - 1]
}

// Shows "Drag to reorder" when the mouse is over a row's handle.
// Not on focus or tap, because those open Astryx's own move hint.
function HandleTooltip({ rowsRef, id }) {
  const { ref, renderTooltip } = useTooltip({ focusTrigger: 'never', touchTrigger: 'none' })
  // Runs after render, once the handle exists.
  useEffect(() => {
    ref(findHandle(rowsRef.current.get(id)) ?? null)
    return () => ref(null)
  }, [ref, rowsRef, id])
  return renderTooltip('Drag to reorder')
}

const SAVE_ERROR = "Couldn't save your ranking. Check your connection and try again."
const CHANGED_ERROR = "Your wishlist changed since you opened this. Here's the latest order."

// The Rank items dialog. Changes stay here until Save. items are in rank order.
// onSave(ids) saves and closes (or throws). onReload() gets the latest items.
export default function RankDialog({ items, onSave, onReload, onClose }) {
  // The items as they were when the dialog opened (or reloaded).
  // order is the user's new arrangement of their ids.
  const [startItems, setStartItems] = useState(items)
  const [order, setOrder] = useState(() => items.map((item) => item.id))
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [isDiscardOpen, setIsDiscardOpen] = useState(false)
  const [failedImageIds, setFailedImageIds] = useState(() => new Set())
  const announce = useAnnounce()
  const isPhone = useMediaQuery('(max-width: 32rem)')
  // Each row's element by item id, and the row to focus after Move to top.
  const rowsRef = useRef(new Map())
  const focusAfterMoveRef = useRef(null)

  const itemById = new Map(startItems.map((item) => [item.id, item]))
  const hasChanges = order.some((id, index) => id !== startItems[index].id)

  // Drag, arrow keys and the tap buttons all report a move here.
  const reorderable = useMemo(
    () => createReorderable({ onReorder: ({ key, to }) => setOrder((current) => moveId(current, key, to)) }),
    [],
  )

  // After Move to top, put keyboard focus on the moved row's handle.
  useEffect(() => {
    const id = focusAfterMoveRef.current
    if (id === null) return
    focusAfterMoveRef.current = null
    findHandle(rowsRef.current.get(id))?.focus()
  }, [order])

  function moveToTop(item) {
    focusAfterMoveRef.current = item.id
    setOrder((current) => moveId(current, item.id, 0))
    announce(`${item.name} moved to the top. It's your goal now.`)
  }

  async function save() {
    if (!hasChanges) return onClose()
    setIsSaving(true)
    setSaveError('')
    try {
      await onSave(order)
    } catch (error) {
      setIsSaving(false)
      if (error.status !== 409) return setSaveError(SAVE_ERROR)
      // Someone added or deleted items elsewhere. Start again from the latest order.
      try {
        const fresh = await onReload()
        setStartItems(fresh)
        setOrder(fresh.map((item) => item.id))
        setSaveError(CHANGED_ERROR)
      } catch {
        setSaveError(SAVE_ERROR)
      }
    }
  }

  function requestClose() {
    if (isSaving) return
    if (hasChanges) setIsDiscardOpen(true)
    else onClose()
  }

  function handleOpenChange(isOpen) {
    if (!isOpen) requestClose()
  }

  return (
    <Dialog
      isOpen
      onOpenChange={handleOpenChange}
      purpose="form"
      width={560}
      variant={isPhone ? 'fullscreen' : 'standard'}
      maxHeight="90dvh"
    >
      <DialogHeader
        title={<>My <em>ranking</em></>}
        subtitle="Your top item is your goal."
        onOpenChange={handleOpenChange}
      />

      <div className="rank-dialog">
        <p className="item-form-hint">Drag the handles, or tap one to move it with arrows.</p>

        {/* Only the list scrolls, so Cancel and Save stay in view however long it is. */}
        <div className="rank-list-scroll">
          <List reorderable={reorderable} hasDividers edge="flush" className="rank-list">
            {order.map((id, index) => {
              const item = itemById.get(id)
              const isGoal = index === 0
              const price = formatPrice(item.priceCents)
              return (
                <ListItem
                  key={id}
                  itemKey={id}
                  // The top row is the goal, so it gets the goal card's blue panel.
                  className={isGoal ? 'rank-row-goal' : undefined}
                  ref={(row) => {
                    if (row) rowsRef.current.set(id, row)
                    else rowsRef.current.delete(id)
                  }}
                  label={item.name}
                  description={price}
                  startContent={(
                    <div className="rank-row-start">
                      <span className="rank-row-number" aria-hidden="true">
                        {isGoal && <GoalStar />}
                        {index + 1}
                      </span>
                      <ItemImage
                        src={failedImageIds.has(id) ? null : item.imageUrl}
                        name={item.name}
                        onError={() => setFailedImageIds((current) => new Set(current).add(id))}
                      />
                    </div>
                  )}
                  endContent={(
                    <>
                      {!isGoal && (
                        <IconButton
                          label={`Move ${item.name} to top`}
                          tooltip="Move to top"
                          icon={<ArrowUpToLine size={16} aria-hidden="true" />}
                          variant="ghost"
                          className="item-action-button"
                          onClick={() => moveToTop(item)}
                        />
                      )}
                      <HandleTooltip rowsRef={rowsRef} id={id} />
                    </>
                  )}
                />
              )
            })}
          </List>
        </div>

        {saveError && <Banner status="error" title={saveError} role="alert" />}

        <div className="item-form-actions">
          <Button label="Cancel" variant="ghost" size="lg" isDisabled={isSaving} onClick={requestClose} />
          <Button label="Save ranking" variant="primary" size="lg" isLoading={isSaving} onClick={save} />
        </div>
      </div>

      <AlertDialog
        isOpen={isDiscardOpen}
        onOpenChange={setIsDiscardOpen}
        title="Discard your new order?"
        description="Your ranking will stay as it was."
        actionLabel="Discard"
        cancelLabel="Keep arranging"
        onAction={onClose}
      />
    </Dialog>
  )
}
