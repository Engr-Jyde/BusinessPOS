import { formatCurrency, formatDateTime } from '../../lib/utils'
import StatusBadge from '../shared/StatusBadge'

export default function OrderDetailSheet({ order, onClose, onVoid }) {
  if (!order) return null

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Order #{order.order_number}</h3>
        <StatusBadge status={order.status} />
      </div>

      <div className="text-sm space-y-1">
        <p><span className="text-muted-foreground">Type:</span> {order.order_type}</p>
        <p><span className="text-muted-foreground">Payment:</span> {order.payment_method}</p>
        <p><span className="text-muted-foreground">Date:</span> {formatDateTime(order.created_at)}</p>
        {order.served_by && <p><span className="text-muted-foreground">Served by:</span> {order.served_by}</p>}
      </div>

      {order.items && (
        <div className="border-t pt-2 space-y-1">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span>{item.quantity}x {item.menu_item_name}</span>
              <span>{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="border-t pt-2 font-bold flex justify-between text-sm">
        <span>Total</span>
        <span>{formatCurrency(order.total)}</span>
      </div>

      <div className="flex gap-2 pt-2">
        {order.status === 'completed' && onVoid && (
          <button onClick={() => onVoid(order.id)} className="flex-1 py-2 border border-destructive text-destructive rounded-lg text-sm">Void</button>
        )}
        <button onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm hover:bg-muted">Close</button>
      </div>
    </div>
  )
}
