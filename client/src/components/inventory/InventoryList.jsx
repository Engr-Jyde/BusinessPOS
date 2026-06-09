import { Edit2, Trash2, ArrowUpCircle } from 'lucide-react'

export default function InventoryList({ items, onEdit, onDelete, onStock }) {
  return (
    <div className="space-y-2">
      {items.map(item => {
        const isLow = item.stock_qty <= item.min_threshold
        return (
          <div key={item.id} className={`flex items-center gap-3 p-3 bg-card border rounded-lg ${isLow ? 'border-destructive/50' : 'border-border'}`}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-medium">{item.name}</h3>
                {isLow && <span className="text-xs text-destructive font-medium">Low!</span>}
              </div>
              <p className="text-xs text-muted-foreground">{item.stock_qty} {item.unit}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => onStock(item)} className="p-2 hover:bg-muted rounded-lg"><ArrowUpCircle className="w-4 h-4 text-green-600" /></button>
              <button onClick={() => onEdit(item)} className="p-2 hover:bg-muted rounded-lg"><Edit2 className="w-4 h-4 text-muted-foreground" /></button>
              <button onClick={() => onDelete(item.id)} className="p-2 hover:bg-muted rounded-lg"><Trash2 className="w-4 h-4 text-destructive" /></button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
