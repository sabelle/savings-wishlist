import { Button } from '@astryxdesign/core/Button'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Selector } from '@astryxdesign/core/Selector'
import ListOrdered from 'lucide-react/icons/list-ordered'
import Tags from 'lucide-react/icons/tags'
import { categoryLabel } from '../categories/categoryLabel.js'

function CategoryTab({ label, count, isActive, onSelect }) {
  return (
    <button type="button" className="category-tab" aria-pressed={isActive} onClick={onSelect}>
      <span className="category-tab-label">{label}</span>
      <span className="category-tab-count">{count}</span>
    </button>
  )
}

// categoryCounts is a list of { category, count } for categories that have items.
// onRank opens the ranking dialog; leave it out to hide the Rank items button.
export default function ItemToolbar({
  totalCount,
  categoryCounts,
  activeCategory,
  allCategoriesValue,
  onCategoryChange,
  sortOptions,
  sortOrder,
  onSortChange,
  onRank,
}) {
  const isNarrow = useMediaQuery('(max-width: 52rem)')
  const useCategoryMenu = isNarrow || categoryCounts.length > 5
  const filters = [
    { category: allCategoriesValue, label: 'All categories', count: totalCount },
    ...categoryCounts.map(({ category, count }) => ({ category, label: categoryLabel(category), count })),
  ]

  return (
    <div className="item-toolbar">
      {useCategoryMenu ? (
        <div className="item-category-filter">
          <Selector
            label="Filter by category"
            isLabelHidden
            variant="secondary"
            size="lg"
            width="100%"
            startIcon={<Tags size={16} aria-hidden="true" />}
            options={filters.map(({ label, count }, index) => ({
              value: String(index),
              label: `${label} (${count})`,
            }))}
            value={String(filters.findIndex(({ category }) => category === activeCategory))}
            onChange={(value) => onCategoryChange(filters[Number(value)].category)}
          />
        </div>
      ) : (
        <div className="category-tabs" role="group" aria-label="Filter by category">
          {filters.map(({ category, label, count }) => (
            <CategoryTab
              key={category === allCategoriesValue ? 'all-categories' : `category-${category ?? ''}`}
              label={category === allCategoriesValue ? 'All' : label}
              count={count}
              isActive={activeCategory === category}
              onSelect={() => onCategoryChange(category)}
            />
          ))}
        </div>
      )}

      <div className="item-toolbar-actions">
        <Selector
          label="Sort items"
          isLabelHidden
          variant="secondary"
          size="lg"
          options={sortOptions}
          value={sortOrder}
          onChange={onSortChange}
        />
        {onRank && (
          <Button
            label="Rank items"
            variant="secondary"
            size="lg"
            icon={<ListOrdered size={16} aria-hidden="true" />}
            onClick={(event) => onRank(event.currentTarget)}
          />
        )}
      </div>
    </div>
  )
}
