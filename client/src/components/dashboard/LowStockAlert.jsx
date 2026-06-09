import { AlertTriangle } from 'lucide-react'

export default function LowStockAlert({ items }) {
  const lowItems = items?.filter(i => i.stock_qty <= i.min_threshold) || []

  if (lowItems.length === 0) return null

  return (
    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="w-4 h-4 text-destructive" />
        <h4 className="text-sm font-medium text-destructive">Low Stock Alert</h4>
      </div>
      <div className="space-y-1">
        {lowItems.map(item => (
          <div key={item.id} className="flex justify-between text-xs">
            <span>{item.name}</span>
            <span className="text-destructive font-medium">{item.stock_qty} {item.unit}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
