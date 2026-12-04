async function request(path, { body, signal } = {}) {
  const response = await fetch(`/api/items${path}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.error || 'Could not reach your wishlist. Try again.')
  }
  return data
}

export const itemsApi = {
  async list(signal) {
    return (await request('', { signal })).items
  },
  async add(item) {
    return (await request('', { body: item })).item
  },
  async decide(id, decision, days) {
    return (await request(`/${id}/decision`, { body: { decision, days } })).item
  },
  async moveBack(id) {
    return (await request(`/${id}/move-back`, { body: {} })).item
  },
}
