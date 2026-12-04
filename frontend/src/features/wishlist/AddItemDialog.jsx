import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { Selector } from '@astryxdesign/core/Selector'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useState } from 'react'
import { categoryLabels } from './itemMath.js'

const categoryOptions = Object.entries(categoryLabels).map(([value, label]) => ({ value, label }))

// Minimal add form so items can enter the waiting period. Editing and deleting belong to the wishlist feature.
export default function AddItemDialog({ onClose, onAdd }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState(null)
  const [category, setCategory] = useState('clothes')
  const [link, setLink] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    if (!name.trim() || price === null || price < 0) {
      setError('Add a name and a price of $0 or more.')
      return
    }

    setPending(true)
    setError('')
    try {
      await onAdd({ name, priceCents: Math.round(price * 100), category, link, imageUrl })
      onClose()
    } catch (error) {
      setError(error.message)
      setPending(false)
    }
  }

  return (
    <Dialog isOpen onOpenChange={(isOpen) => !isOpen && !pending && onClose()} width={460}>
      <DialogHeader
        title="Add an item"
        subtitle="Every item waits 14 days before you decide."
        onOpenChange={(isOpen) => !isOpen && !pending && onClose()}
      />
      <form className="add-item-form" onSubmit={handleSubmit}>
        <TextInput label="Name" value={name} onChange={setName} maxLength={200} isRequired width="100%" />
        <NumberInput label="Price" value={price} onChange={setPrice} min={0} step={0.01} units="USD" isRequired width="100%" />
        <Selector label="Category" options={categoryOptions} value={category} onChange={setCategory} width="100%" />
        <TextInput label="Link" type="url" value={link} onChange={setLink} isOptional width="100%" />
        <TextInput label="Image URL" type="url" value={imageUrl} onChange={setImageUrl} isOptional width="100%" />
        {error && <Banner status="error" title={error} role="alert" />}
        <Button type="submit" label="Add to wishlist" variant="primary" isLoading={pending} />
      </form>
    </Dialog>
  )
}
