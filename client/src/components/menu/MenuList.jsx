import { formatCurrency } from '../../lib/utils'
import { Edit2, Trash2 } from 'lucide-react'

export default function MenuList({ items, onEdit, onDelete }) {
  return (
    <div className="space-y-2">
      {items.map(item => (
        <div key={item.id} className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
          {item.image && <img src={item.image} alt="" className="w-12 h-12 rounded-md object-cover" />}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium truncate">{item.name}</h3>
            <p className="text-xs text-muted-foreground">{item.category} · {formatCurrency(item.price)}</p>
          </div>
          <div className="flex gap-1">
            <button onClick={() => onEdit(item)} className="p-2 hover:bg-muted rounded-lg">
              <Edit2 className="w-4 h-4 text-muted-foreground" />
            </button>
            <button onClick={() => onDelete(item.id)} className="p-2 hover:bg-muted rounded-lg">
              <Trash2 className="w-4 h-4 text-destructive" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
