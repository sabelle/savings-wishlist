import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { IconButton } from '@astryxdesign/core/IconButton'
import { Spinner } from '@astryxdesign/core/Spinner'
import Plus from 'lucide-react/icons/plus'
import Trash2 from 'lucide-react/icons/trash-2'
import { useRef, useState } from 'react'
import AddCategoryDialog from './AddCategoryDialog.jsx'
import { DEFAULT_CATEGORY } from './categoryLabel.js'
import { useCategories } from './useCategories.js'

export default function CategoriesPage() {
  const { categories, error, reload, addCategory, removeCategory } = useCategories()
  const [isAdding, setIsAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [isRemoving, setIsRemoving] = useState(false)
  const [removeError, setRemoveError] = useState('')
  const addButtonRef = useRef(null)

  async function confirmRemoval() {
    if (isRemoving) return
    setIsRemoving(true)
    try {
      await removeCategory(removing.id)
      setRemoving(null)
      requestAnimationFrame(() => addButtonRef.current?.focus())
    } catch (error) {
      setRemoveError(error.message)
      setRemoving(null)
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <>
      <header className="wishlist-header">
        <h1 className="page-title wishlist-title">Categories</h1>
        {categories && (
          <Button
            ref={addButtonRef}
            label="Add category"
            variant="primary"
            icon={<Plus size={16} aria-hidden="true" />}
            onClick={() => setIsAdding(true)}
          />
        )}
      </header>
      {error && (
        <div className="error-retry">
          <Banner status="error" title={error} role="alert" />
          <Button label="Try again" onClick={reload} />
        </div>
      )}
      {removeError && <Banner status="error" title={removeError} role="alert" />}
      {!categories && !error && <Spinner label="Loading categories…" size="sm" />}
      {categories?.length > 0 && (
        <ul className="category-list">
          {categories.map((category) => (
            <li key={category.id}>
              <span>{category.name}</span>
              {category.name === DEFAULT_CATEGORY ? (
                <span className="category-default" title="This category cannot be deleted">Default</span>
              ) : (
                <IconButton
                  label={`Remove ${category.name}`}
                  tooltip="Remove category"
                  icon={<Trash2 size={16} aria-hidden="true" />}
                  variant="ghost"
                  onClick={() => {
                    setRemoveError('')
                    setRemoving(category)
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      {isAdding && <AddCategoryDialog onAdd={addCategory} onClose={() => setIsAdding(false)} />}
      {removing && (
        <AlertDialog
          isOpen
          onOpenChange={(isOpen) => {
            if (!isOpen && !isRemoving) setRemoving(null)
          }}
          title={`Remove “${removing.name}”?`}
          description="Items in this category will move to Uncategorized."
          actionLabel="Remove category"
          actionVariant="destructive"
          isActionLoading={isRemoving}
          onAction={confirmRemoval}
        />
      )}
    </>
  )
}
