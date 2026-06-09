import { cn } from '../../lib/utils'

const categoryEmojis = {
  'All': '📋',
  'Food': '🍚',
  'Drinks': '☕',
  'Snacks': '🍟',
  'Others': '📦',
  'Desserts': '🍰',
  'Meals': '🍽️',
  'Beverages': '🥤',
}

export default function CategorySidebar({ categories, selected, onSelect }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 px-1 bg-[hsl(var(--secondary))] border-r border-border min-w-[72px] sm:min-w-[100px] overflow-y-auto">
      <button
        onClick={() => onSelect('All')}
        className={cn(
          'flex flex-col items-center gap-0.5 px-2 py-3 rounded-lg text-center transition-all min-h-[44px]',
          selected === 'All'
            ? 'bg-primary text-primary-foreground border-l-[3px] border-l-accent'
            : 'hover:bg-background text-muted-foreground'
        )}
      >
        <span className="text-lg">📋</span>
        <span className="text-[10px] sm:text-xs font-medium leading-tight">All</span>
      </button>
      {categories.map(cat => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={cn(
            'flex flex-col items-center gap-0.5 px-2 py-3 rounded-lg text-center transition-all min-h-[44px]',
            selected === cat
              ? 'bg-primary text-primary-foreground border-l-[3px] border-l-accent'
              : 'hover:bg-background text-muted-foreground'
          )}
        >
          <span className="text-lg">{categoryEmojis[cat] || '🏷️'}</span>
          <span className="text-[10px] sm:text-xs font-medium leading-tight">{cat}</span>
        </button>
      ))}
    </div>
  )
}
