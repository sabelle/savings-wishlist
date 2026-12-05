import { authenticatedRequest } from '../auth/authenticatedRequest.js'

function request(path, options) {
  return authenticatedRequest(`/api/items${path}`, options)
}

export async function listItems(signal) {
  const data = await request('', { signal })
  return data.items
}

export async function createItem(item) {
  const data = await request('', { method: 'POST', body: item })
  return data.item
}

export async function updateItem(id, item) {
  const data = await request(`/${id}`, { method: 'PUT', body: item })
  return data.item
}

export async function deleteItem(id) {
  await request(`/${id}`, { method: 'DELETE' })
}

// Undo a delete. The item comes back with its original id and date added.
export async function restoreItem(id) {
  const data = await request(`/${id}/restore`, { method: 'POST', body: {} })
  return data.item
}

// Saves a new ranking. ids lists every item id, top first. Returns the items in their new order.
export async function saveOrder(ids) {
  const data = await request('/order', { method: 'PUT', body: { ids } })
  return data.items
}

// Bought and passed-on items, newest decision first.
export async function listDecided(signal) {
  const data = await request('/decided', { signal })
  return data.items
}

// decision is 'purchased', 'passed', or 'wait' (with days from WAIT_OPTIONS).
export async function decideItem(id, decision, days) {
  const data = await request(`/${id}/decision`, { method: 'POST', body: { decision, days } })
  return data.item
}

// Undo a decision. The item goes back on the wishlist, in its old place if it's still free.
export async function moveBackItem(id) {
  const data = await request(`/${id}/move-back`, { method: 'POST', body: {} })
  return data.item
}
