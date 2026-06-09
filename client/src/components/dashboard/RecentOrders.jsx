import { formatCurrency, formatTime } from '../../lib/utils'
import StatusBadge from '../shared/StatusBadge'

export default function RecentOrders({ orders }) {
  if (!orders || orders.length === 0) return <p className="text-sm text-muted-foreground">No recent orders</p>

  return (
    <div className="space-y-2">
      {orders.slice(0, 5).map(order => (
        <div key={order.id} className="flex items-center justify-between text-sm">
          <div>
            <span className="font-medium">#{order.order_number}</span>
            <span className="text-muted-foreground ml-2">{formatTime(order.created_at)}</span>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <span className="font-medium">{formatCurrency(order.total)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
