import { formatCurrency } from '../../lib/utils'
import { Plus } from 'lucide-react'

export default function MenuItemCard({ item, onAdd }) {
  return (
    <button
      onClick={() => onAdd(item)}
      disabled={!item.is_available}
      className="flex flex-col bg-card border border-border rounded-lg p-3 hover:shadow-md hover:border-primary/30 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed group"
    >
      {item.image && (
        <div className="w-full h-20 rounded-md overflow-hidden mb-2 bg-muted">
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-foreground truncate">{item.name}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{item.category}</p>
      </div>
      <div className="flex items-center justify-between mt-2 w-full">
        <span className="text-sm font-semibold text-primary">{formatCurrency(item.price)}</span>
        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <Plus className="w-3.5 h-3.5" />
        </div>
      </div>
    </button>
  )
}
