import { authenticatedRequest } from '../auth/authenticatedRequest.js'
import { useSessionData, useSessionResource } from '../auth/useSessionResource.js'
import { DEFAULT_CATEGORY } from './categoryLabel.js'

const PATH = '/api/categories'

export function useCategories() {
  const { data: categories, error, update: setCategories, reload } = useSessionResource('categories')
  const { items, decisions } = useSessionData()

  async function addCategory(name) {
    const { category } = await authenticatedRequest(PATH, { method: 'POST', body: { name } })
    setCategories((current) => [...current.filter((other) => other.id !== category.id), category]
      .sort((a, b) => a.name.localeCompare(b.name)))
    return category
  }

  async function removeCategory(id) {
    const removedName = categories.find((category) => category.id === id)?.name
    await authenticatedRequest(`${PATH}/${id}`, { method: 'DELETE' })
    setCategories((current) => current.filter((category) => category.id !== id))
    // PostgreSQL moves these items to the default category on deletion.
    const reassign = (current) => current.some((item) => item.category === removedName)
      ? current.map((item) => item.category === removedName ? { ...item, category: DEFAULT_CATEGORY } : item)
      : current
    items.update(reassign)
    decisions.update(reassign)
  }

  return { categories, error: error?.message ?? '', reload, addCategory, removeCategory }
}
