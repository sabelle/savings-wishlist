export const DEFAULT_CATEGORY = 'Uncategorized'

export function categoryLabel(category) {
  return category ?? DEFAULT_CATEGORY
}
