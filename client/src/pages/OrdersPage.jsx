import { useEffect, useState } from 'react'
import { useOrders } from '../hooks/useOrders'
import { formatCurrency, formatDateTime } from '../lib/utils'
import StatusBadge from '../components/shared/StatusBadge'
import EmptyState from '../components/shared/EmptyState'
import { Receipt, Eye } from 'lucide-react'

export default function OrdersPage() {
  const { orders, loading, fetchOrders, getOrder, voidOrder } = useOrders()
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  const handleViewOrder = async (id) => {
    const order = await getOrder(id)
    setSelectedOrder(order)
  }

  const handleVoid = async (id) => {
    const reason = prompt('Reason for voiding this order:')
    if (!reason) return
    await voidOrder(id, reason, 'Admin')
    setSelectedOrder(null)
    fetchOrders()
  }

  return (
    <div className="p-4 pb-20 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Orders</h2>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {['all', 'completed', 'held', 'voided'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 text-xs rounded-full whitespace-nowrap ${filter === f ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Receipt} title="No orders" description="Orders will appear here" />
      ) : (
        <div className="space-y-2">
          {filtered.map(order => (
            <div key={order.id} className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">#{order.order_number}</span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {order.order_type} · {order.payment_method} · {formatCurrency(order.total)}
                </p>
                <p className="text-xs text-muted-foreground">{formatDateTime(order.created_at)}</p>
              </div>
              <button onClick={() => handleViewOrder(order.id)} className="p-2 hover:bg-muted rounded-lg">
                <Eye className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onVoid={handleVoid} />
      )}
    </div>
  )
}

function OrderDetailModal({ order, onClose, onVoid }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl p-6 max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Order #{order.order_number}</h3>
          <StatusBadge status={order.status} />
        </div>

        <div className="text-sm space-y-2">
          <p><span className="text-muted-foreground">Type:</span> {order.order_type}</p>
          {order.table_number && <p><span className="text-muted-foreground">Table:</span> {order.table_number}</p>}
          {order.customer_name && <p><span className="text-muted-foreground">Customer:</span> {order.customer_name}</p>}
          <p><span className="text-muted-foreground">Payment:</span> {order.payment_method}</p>
          <p><span className="text-muted-foreground">Served by:</span> {order.served_by}</p>
          <p><span className="text-muted-foreground">Date:</span> {formatDateTime(order.created_at)}</p>
        </div>

        {order.items && (
          <div className="mt-4 border-t pt-3 space-y-1.5">
            <h4 className="text-sm font-medium">Items</h4>
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>{item.quantity}x {item.menu_item_name}</span>
                <span>{formatCurrency(item.subtotal)}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 pt-3 border-t space-y-1 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
          {order.discount_value > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatCurrency(order.discount_value)}</span></div>}
          <div className="flex justify-between font-bold"><span>Total</span><span>{formatCurrency(order.total)}</span></div>
        </div>

        {order.void_reason && (
          <p className="mt-3 text-sm text-destructive">Void reason: {order.void_reason}</p>
        )}

        <div className="flex gap-2 mt-4">
          {order.status === 'completed' && (
            <button onClick={() => onVoid(order.id)} className="flex-1 py-2 border border-destructive text-destructive rounded-lg text-sm hover:bg-destructive/10">Void Order</button>
          )}
          <button onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm hover:bg-muted">Close</button>
        </div>
      </div>
    </div>
  )
}
