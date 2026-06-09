import { useCart } from '../../hooks/useCart'
import { Play, X } from 'lucide-react'

export default function OrderHoldTabs() {
  const { heldOrders, holdOrder, resumeOrder, removeHeldOrder, items } = useCart()

  if (heldOrders.length === 0) return null

  return (
    <div className="flex gap-2 px-3 py-2 border-b border-border overflow-x-auto bg-card">
      {heldOrders.map(order => (
        <div key={order.id} className="flex items-center gap-1 px-3 py-1.5 bg-muted rounded-lg text-xs shrink-0">
          <button onClick={() => resumeOrder(order.id)} className="flex items-center gap-1 min-h-[32px]">
            <Play className="w-3 h-3 text-green-600" />
            <span className="font-medium">{order.customerName || order.orderType || 'Held'}</span>
            <span className="text-muted-foreground">({order.items.length})</span>
          </button>
          <button onClick={() => removeHeldOrder(order.id)} className="p-0.5 hover:bg-destructive/10 rounded ml-1">
            <X className="w-3 h-3 text-destructive" />
          </button>
        </div>
      ))}
      {items.length > 0 && (
        <button onClick={holdOrder} className="px-3 py-1.5 border border-dashed border-border rounded-lg text-xs text-muted-foreground hover:bg-muted min-h-[32px] shrink-0">
          + Hold current
        </button>
      )}
    </div>
  )
}
