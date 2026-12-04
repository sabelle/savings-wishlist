import { Selector } from '@astryxdesign/core/Selector'

function CategoryTab({ label, count, isActive, onSelect }) {
  return (
    <button type="button" className="category-tab" aria-pressed={isActive} onClick={onSelect}>
      {label} <span className="category-tab-count">{count}</span>
    </button>
  )
}

// categoryCounts is a list of { category, count } for categories that have items.
export default function ItemToolbar({
  totalCount,
  categoryCounts,
  activeCategory,
  onCategoryChange,
  sortOptions,
  sortOrder,
  onSortChange,
}) {
  return (
    <div className="item-toolbar">
      <div className="category-tabs" role="group" aria-label="Filter by category">
        <CategoryTab
          label="All"
          count={totalCount}
          isActive={activeCategory === 'All'}
          onSelect={() => onCategoryChange('All')}
        />
        {categoryCounts.map(({ category, count }) => (
          <CategoryTab
            key={category}
            label={category}
            count={count}
            isActive={activeCategory === category}
            onSelect={() => onCategoryChange(category)}
          />
        ))}
      </div>

      <Selector
        label="Sort items"
        isLabelHidden
        variant="secondary"
        options={sortOptions}
        value={sortOrder}
        onChange={onSortChange}
      />
    </div>
  )
}
