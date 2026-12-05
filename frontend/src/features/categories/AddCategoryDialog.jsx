import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useState } from 'react'
import './categories.css'

export default function AddCategoryDialog({ onAdd, onClose }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function handleOpenChange(isOpen) {
    if (!isOpen && !isSaving) onClose()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving || !name.trim()) return
    setIsSaving(true)
    setError('')
    try {
      await onAdd(name.trim())
      onClose()
    } catch (error) {
      setError(error.message)
      setIsSaving(false)
    }
  }

  return (
    <Dialog isOpen onOpenChange={handleOpenChange} purpose="form" width={420}>
      <DialogHeader title="Add category" onOpenChange={handleOpenChange} />
      <form className="category-form" onSubmit={handleSubmit}>
        <TextInput
          label="Category name"
          htmlName="categoryName"
          maxLength={60}
          width="100%"
          required
          hasAutoFocus
          value={name}
          onChange={setName}
        />
        {error && <Banner status="error" title={error} role="alert" />}
        <div className="item-form-actions">
          <Button label="Cancel" variant="ghost" isDisabled={isSaving} onClick={onClose} />
          <Button label="Add category" type="submit" variant="primary" isDisabled={!name.trim()} isLoading={isSaving} />
        </div>
      </form>
    </Dialog>
  )
}
