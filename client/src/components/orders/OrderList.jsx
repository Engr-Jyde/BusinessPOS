import { formatCurrency, formatDateTime } from '../../lib/utils'
import StatusBadge from '../shared/StatusBadge'
import { Eye } from 'lucide-react'

export default function OrderList({ orders, onView }) {
  return (
    <div className="space-y-2">
      {orders.map(order => (
        <div key={order.id} className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">#{order.order_number}</span>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {order.order_type} · {formatCurrency(order.total)} · {formatDateTime(order.created_at)}
            </p>
          </div>
          <button onClick={() => onView(order.id)} className="p-2 hover:bg-muted rounded-lg">
            <Eye className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      ))}
    </div>
  )
}
