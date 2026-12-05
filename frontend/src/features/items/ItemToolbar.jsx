import { Button } from '@astryxdesign/core/Button'
import { Selector } from '@astryxdesign/core/Selector'
import ListOrdered from 'lucide-react/icons/list-ordered'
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
  return (
    <div className="item-toolbar">
      <div className="category-tabs" role="group" aria-label="Filter by category">
        <CategoryTab
          label="All"
          count={totalCount}
          isActive={activeCategory === allCategoriesValue}
          onSelect={() => onCategoryChange(allCategoriesValue)}
        />
        {categoryCounts.map(({ category, count }) => (
          <CategoryTab
            key={category ?? ''}
            label={categoryLabel(category)}
            count={count}
            isActive={activeCategory === category}
            onSelect={() => onCategoryChange(category)}
          />
        ))}
      </div>

      <div className="item-toolbar-actions">
        <Selector
          label="Sort items"
          isLabelHidden
          variant="secondary"
          options={sortOptions}
          value={sortOrder}
          onChange={onSortChange}
        />
        {onRank && (
          <Button
            label="Rank items"
            variant="secondary"
            icon={<ListOrdered size={16} aria-hidden="true" />}
            onClick={(event) => onRank(event.currentTarget)}
          />
        )}
      </div>
    </div>
  )
}
