import { useCart } from '../../hooks/useCart'
import { Clock, Play, X } from 'lucide-react'
import { formatCurrency } from '../../lib/utils'

export default function OrderHoldTabs() {
  const { heldOrders, holdOrder, resumeOrder, removeHeldOrder, items } = useCart()

  return (
    <div className="border-t border-border p-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-medium text-muted-foreground flex items-center gap-1">
          <Clock className="w-3 h-3" /> Held Orders ({heldOrders.length})
        </h4>
        {items.length > 0 && (
          <button onClick={holdOrder} className="text-xs text-primary hover:underline">Hold Current</button>
        )}
      </div>
      {heldOrders.length > 0 && (
        <div className="space-y-1.5 max-h-32 overflow-y-auto">
          {heldOrders.map(order => (
            <div key={order.id} className="flex items-center justify-between bg-muted/50 rounded p-2 text-xs">
              <div>
                <span className="font-medium">{order.customerName || order.orderType || 'Order'}</span>
                <span className="text-muted-foreground ml-2">{order.items.length} items</span>
              </div>
              <div className="flex gap-1">
                <button onClick={() => resumeOrder(order.id)} className="p-1 hover:bg-background rounded" title="Resume">
                  <Play className="w-3 h-3 text-green-600" />
                </button>
                <button onClick={() => removeHeldOrder(order.id)} className="p-1 hover:bg-background rounded" title="Delete">
                  <X className="w-3 h-3 text-destructive" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
