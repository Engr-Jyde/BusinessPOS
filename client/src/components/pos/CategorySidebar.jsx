import { cn } from '../../lib/utils'

export default function CategorySidebar({ categories, selected, onSelect }) {
  return (
    <div className="flex flex-col gap-1 p-2 bg-card border-r border-border min-w-[100px] overflow-y-auto">
      <button
        onClick={() => onSelect('All')}
        className={cn(
          'px-3 py-2 rounded-md text-xs font-medium text-left transition-colors',
          selected === 'All' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-foreground'
        )}
      >
        All
      </button>
      {categories.map(cat => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={cn(
            'px-3 py-2 rounded-md text-xs font-medium text-left transition-colors',
            selected === cat ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-foreground'
          )}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}
