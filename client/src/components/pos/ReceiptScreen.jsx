import { useEffect, useState, useContext } from 'react'
import { useCart } from '../../hooks/useCart'
import { useSettings } from '../../hooks/useSettings'
import { formatCurrency } from '../../lib/utils'
import { Check, Printer } from 'lucide-react'

export default function ReceiptScreen({ order, onDone }) {
  const { clearCart } = useCart()
  const { getSetting } = useSettings()
  const [countdown, setCountdown] = useState(parseInt(getSetting('receipt_clear_timer', '60')))

  useEffect(() => {
    clearCart()
  }, [clearCart])

  useEffect(() => {
    if (countdown <= 0) {
      onDone()
      return
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown, onDone])

  return (
    <div className="flex flex-col items-center h-full p-4 overflow-y-auto">
      <div className="w-full max-w-sm">
        <div className="text-center mb-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
            <Check className="w-6 h-6 text-green-600" />
          </div>
          <h2 className="text-lg font-semibold">Order Complete!</h2>
          <p className="text-sm text-muted-foreground">Order #{order.order_number}</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-4 space-y-3 text-sm">
          <div className="text-center border-b pb-3">
            <h3 className="font-bold">{getSetting('business_name', 'FlowPOS')}</h3>
            <p className="text-xs text-muted-foreground">{getSetting('address', '')}</p>
            {getSetting('tin') && <p className="text-xs text-muted-foreground">TIN: {getSetting('tin')}</p>}
          </div>

          <div className="border-b pb-2 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Type: {order.order_type}</span>
              <span>{new Date(order.created_at).toLocaleString()}</span>
            </div>
            {order.table_number && <p className="text-xs">Table: {order.table_number}</p>}
            {order.served_by && <p className="text-xs">Served by: {order.served_by}</p>}
          </div>

          {order.items?.map((item, i) => (
            <div key={i} className="flex justify-between">
              <span>{item.quantity}x {item.menu_item_name}</span>
              <span>{formatCurrency(item.subtotal)}</span>
            </div>
          ))}

          <div className="border-t pt-2 space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount_value > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount_value)}</span>
              </div>
            )}
            {order.vat_amount > 0 && (
              <div className="flex justify-between">
                <span>VAT (12%)</span>
                <span>{formatCurrency(order.vat_amount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base border-t pt-1">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Paid ({order.payment_method})</span>
              <span>{formatCurrency(order.amount_tendered || order.total)}</span>
            </div>
            {order.change_amount > 0 && (
              <div className="flex justify-between text-xs">
                <span>Change</span>
                <span>{formatCurrency(order.change_amount)}</span>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-muted-foreground pt-2 border-t">
            {getSetting('receipt_footer', 'Thank you for your order!')}
          </p>
        </div>

        <div className="flex gap-2 mt-4">
          <button onClick={onDone} className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium">
            New Order ({countdown}s)
          </button>
        </div>
      </div>
    </div>
  )
}
