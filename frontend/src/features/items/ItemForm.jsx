import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Selector } from '@astryxdesign/core/Selector'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import { useState } from 'react'
import AddCategoryDialog from '../categories/AddCategoryDialog.jsx'
import { categoryLabel, DEFAULT_CATEGORY } from '../categories/categoryLabel.js'
import { useCategories } from '../categories/useCategories.js'
import { ItemImage } from './ItemCard.jsx'
import { formatAddedDate, formatPrice } from './itemFormat.js'

// Limits match the checks in backend/src/features/items/items.routes.js. Keep them in sync.
const MAX_PRICE_CENTS = 100_000_000

function toFormValues(item) {
  return {
    name: item.name ?? '',
    price: item.priceCents === undefined ? '' : (item.priceCents / 100).toFixed(2),
    category: item.category ?? DEFAULT_CATEGORY,
    link: item.link ?? '',
    imageUrl: item.imageUrl ?? '',
  }
}

// "www.shop.com" becomes "https://www.shop.com". Empty stays empty.
function toWebAddress(text) {
  const trimmed = text.trim()
  if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function isWebAddress(text) {
  try {
    const url = new URL(text)
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.')
  } catch {
    return false
  }
}

// Accepts "45", "45.5", "$1,250.00". Returns whole cents, or null if it isn't a price.
function readPriceCents(text) {
  const cleaned = text.replace(/[$,\s]/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null
  return Math.round(Number(cleaned) * 100)
}

// Returns { errors } keyed by field name, or { item } ready to send to the API.
function validate(values) {
  const errors = {}
  const priceCents = readPriceCents(values.price)
  const link = toWebAddress(values.link)
  const imageUrl = toWebAddress(values.imageUrl)

  if (!values.name.trim()) errors.name = 'Name is required. Enter what the item is called.'

  if (!values.price.trim()) errors.price = 'Price is required. Enter 0 if it\'s free.'
  else if (priceCents === null) errors.price = 'Enter a price of $0 or more, like 24.99.'
  else if (priceCents > MAX_PRICE_CENTS) errors.price = 'Keep the price at $1,000,000 or less.'

  if (link && !isWebAddress(link)) errors.link = 'Enter a web address, like https://shop.com/item.'
  if (imageUrl && !isWebAddress(imageUrl)) errors.imageUrl = 'Enter a web address, like https://shop.com/photo.jpg.'

  if (Object.keys(errors).length > 0) return { errors }
  return {
    item: { name: values.name.trim(), priceCents, category: values.category, link, imageUrl },
  }
}

// Shows the item the way its card will look, using the same card styles, including the
// "Added" date. Hidden from screen readers because it repeats what is in the fields.
function ItemPreview({ values, addedDate, imageUrl, onImageError }) {
  const name = values.name.trim()
  const priceCents = readPriceCents(values.price)

  return (
    <div className="item-form-preview" aria-hidden="true">
      <ItemImage src={imageUrl} name={name} onError={onImageError} />
      <div>
        <p className="item-name">{name || 'Your item'}</p>
        <p className="item-price">{priceCents === null ? '—' : formatPrice(priceCents)}</p>
        <p className="item-meta">{categoryLabel(values.category)} · Added {addedDate}</p>
      </div>
    </div>
  )
}

export default function ItemForm({ item, onSave, onClose }) {
  const isEditing = item.id !== undefined
  // A new item's date is set when it's saved, so "today".
  const addedDate = isEditing ? formatAddedDate(item.createdAt) : 'today'
  const [initialValues] = useState(() => toFormValues(item))
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isDiscardOpen, setIsDiscardOpen] = useState(false)
  const [failedImageUrl, setFailedImageUrl] = useState(null)
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const { categories, error: categoryError, reload: reloadCategories, addCategory } = useCategories()
  const isPhone = useMediaQuery('(max-width: 32rem)')

  const hasChanges = JSON.stringify(values) !== JSON.stringify(initialValues)
  const previewUrl = toWebAddress(values.imageUrl)
  const hasImageFailed = previewUrl === failedImageUrl
  const shownImageUrl = isWebAddress(previewUrl) && !hasImageFailed ? previewUrl : null
  const selectedCategory = categories?.find(({ name }) => name === values.category)
    ?? categories?.find(({ name }) => name === DEFAULT_CATEGORY)
  const category = selectedCategory?.name ?? values.category

  // Typing in a field clears that field's error, so fixed fields stop showing red.
  function updateField(field) {
    return (value) => {
      setValues((current) => ({ ...current, [field]: value }))
      setErrors((current) => ({ ...current, [field]: undefined }))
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

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return

    const form = event.currentTarget
    const result = validate({ ...values, category })
    setErrors(result.errors ?? {})
    setSaveError('')

    if (result.errors) {
      const firstInvalidField = Object.keys(result.errors)[0]
      form.elements.namedItem(firstInvalidField)?.focus()
      return
    }

    setIsSaving(true)
    try {
      await onSave(result.item)
    } catch (error) {
      if (error.status === 409) reloadCategories()
      setSaveError(error.message)
      setIsSaving(false)
    }
  }

  function errorStatus(field) {
    return errors[field] ? { type: 'error', message: errors[field] } : undefined
  }

  return (
    <Dialog
      isOpen
      onOpenChange={handleOpenChange}
      purpose="form"
      width={760}
      variant={isPhone ? 'fullscreen' : 'standard'}
      maxHeight="90dvh"
    >
      <DialogHeader
        title={isEditing ? <>Edit <em>item</em></> : <>Add an <em>item</em></>}
        onOpenChange={handleOpenChange}
      />

      <form className="item-form" onSubmit={handleSubmit} noValidate>
        <div className="item-form-layout">
          {isEditing && <VisuallyHidden as="p">Added {addedDate}.</VisuallyHidden>}
          <ItemPreview
            values={{ ...values, category }}
            addedDate={addedDate}
            imageUrl={shownImageUrl}
            onImageError={() => setFailedImageUrl(previewUrl)}
          />

          <div className="item-form-fields">
            <TextInput
              label="Name"
              htmlName="name"
              maxLength={120}
              width="100%"
              size="lg"
              hasAutoFocus
              value={values.name}
              onChange={updateField('name')}
              status={errorStatus('name')}
              statusVariant="detached"
            />

            <div className="item-form-row">
              <TextInput
                label="Price"
                htmlName="price"
                inputMode="decimal"
                placeholder="0.00"
                startIcon={<span aria-hidden="true">$</span>}
                width="100%"
                size="lg"
                value={values.price}
                onChange={updateField('price')}
                status={errorStatus('price')}
                statusVariant="detached"
              />
              <Selector
                label="Category"
                htmlName="category"
                options={[
                  ...(categories ?? []).map(({ id, name }) => ({ value: String(id), label: name })),
                  { type: 'divider' },
                  { value: 'add', label: 'Add category…' },
                ]}
                width="100%"
                size="lg"
                isDisabled={!categories || isSaving}
                value={selectedCategory ? String(selectedCategory.id) : ''}
                onChange={(value) => {
                  if (value === 'add') setIsAddingCategory(true)
                  else updateField('category')(categories.find(({ id }) => String(id) === value)?.name ?? DEFAULT_CATEGORY)
                }}
              />
            </div>
            {categoryError && (
              <div className="error-retry">
                <Banner status="error" title="Couldn't load categories." role="alert" />
                <Button label="Retry categories" onClick={reloadCategories} />
              </div>
            )}

            <fieldset className="item-form-optional">
              <legend>Optional details</legend>
              <TextInput
                label="Link"
                htmlName="link"
                type="url"
                description="The product page, so you can find it later."
                placeholder="https://…"
                maxLength={2048}
                width="100%"
                size="lg"
                value={values.link}
                onChange={updateField('link')}
                status={errorStatus('link')}
                statusVariant="detached"
              />
              <TextInput
                label="Image URL"
                htmlName="imageUrl"
                type="url"
                description="Right-click the product photo, then copy the image address."
                placeholder="https://…"
                maxLength={2048}
                width="100%"
                size="lg"
                value={values.imageUrl}
                onChange={updateField('imageUrl')}
                status={errorStatus('imageUrl')}
                statusVariant="detached"
              />
              {hasImageFailed && (
                <p className="item-form-hint" role="status">
                  Couldn't load this image. We'll show a placeholder instead.
                </p>
              )}
            </fieldset>
          </div>
        </div>

        {saveError && <Banner status="error" title={`Couldn't save. ${saveError}`} role="alert" />}

        <div className="item-form-actions">
          <Button label="Cancel" variant="ghost" size="lg" onClick={requestClose} />
          <Button
            type="submit"
            label={isEditing ? 'Save changes' : 'Add to wishlist'}
            variant="primary"
            size="lg"
            isLoading={isSaving}
          />
        </div>
      </form>

      {isAddingCategory && (
        <AddCategoryDialog
          onAdd={async (name) => {
            const category = await addCategory(name)
            updateField('category')(category.name)
          }}
          onClose={() => setIsAddingCategory(false)}
        />
      )}
      <AlertDialog
        isOpen={isDiscardOpen}
        onOpenChange={setIsDiscardOpen}
        title={isEditing ? 'Discard your changes?' : 'Discard this item?'}
        description="What you typed won't be saved."
        actionLabel="Discard"
        cancelLabel="Keep editing"
        onAction={onClose}
      />
    </Dialog>
  )
}
