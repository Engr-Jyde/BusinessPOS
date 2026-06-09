import { useEffect, useState } from 'react'
import { useCart } from '../../hooks/useCart'
import { useSettings } from '../../hooks/useSettings'
import { formatCurrency } from '../../lib/utils'
import { Check, RotateCcw, ClipboardList } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function ReceiptScreen({ order, onDone }) {
  const { clearCart } = useCart()
  const { getSetting } = useSettings()
  const navigate = useNavigate()
  const [countdown, setCountdown] = useState(parseInt(getSetting('receipt_clear_timer', '60')))

  useEffect(() => { clearCart() }, [clearCart])

  useEffect(() => {
    if (countdown <= 0) { onDone(); return }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown, onDone])

  const orderDate = new Date(order.created_at)

  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-60px)] p-4 overflow-y-auto bg-background">
      {/* Success animation */}
      <div className="text-center mb-4 pt-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3 animate-bounce-once">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-lg font-bold">Order Placed!</h2>
      </div>

      {/* Receipt card */}
      <div className="w-full max-w-[360px] bg-[hsl(var(--card))] border border-border rounded-lg p-5 space-y-3 text-sm shadow-sm">
        {/* Business header */}
        <div className="text-center pb-3 border-b border-dashed border-border">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center mx-auto mb-2">
            <span className="text-sm font-bold text-primary-foreground">{getSetting('business_initial', 'F')}</span>
          </div>
          <h3 className="font-bold">{getSetting('business_name', 'FlowPOS')}</h3>
          <p className="text-xs text-muted-foreground">{getSetting('tagline', '')}</p>
          {getSetting('address') && <p className="text-xs text-muted-foreground">{getSetting('address')}</p>}
          {getSetting('contact_number') && <p className="text-xs text-muted-foreground">{getSetting('contact_number')}</p>}
        </div>

        {/* Order info */}
        <div className="pb-3 border-b border-dashed border-border space-y-0.5">
          <p className="font-semibold">ORDER #{String(order.order_number).padStart(4, '0')}</p>
          <p className="text-xs text-muted-foreground">
            {orderDate.toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })} · {orderDate.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="text-xs capitalize">{order.order_type}{order.table_number ? ` · Table ${order.table_number}` : ''}</p>
        </div>

        {/* Items */}
        <div className="pb-3 border-b border-dashed border-border space-y-1.5">
          {order.items?.map((item, i) => (
            <div key={i}>
              <div className="flex justify-between">
                <span>{item.menu_item_name}</span>
                <span>{item.quantity}x{formatCurrency(item.menu_item_price)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span />
                <span>{formatCurrency(item.subtotal)}</span>
              </div>
              {item.notes && <p className="text-xs text-muted-foreground italic">({item.notes})</p>}
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="pb-3 border-b border-dashed border-border space-y-1">
          <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(order.subtotal)}</span></div>
          {order.discount_value > 0 && <div className="flex justify-between text-green-600"><span>Discount:</span><span>-{formatCurrency(order.discount_value)}</span></div>}
          {order.vat_amount > 0 && <div className="flex justify-between"><span>VAT 12%:</span><span>{formatCurrency(order.vat_amount)}</span></div>}
          <div className="flex justify-between font-bold text-base pt-1"><span>TOTAL:</span><span>{formatCurrency(order.total)}</span></div>
        </div>

        {/* Payment info */}
        <div className="pb-3 border-b border-dashed border-border space-y-0.5 text-xs">
          <div className="flex justify-between"><span className="capitalize">{order.payment_method}</span><span>{formatCurrency(order.amount_tendered || order.total)}</span></div>
          {order.change_amount > 0 && <div className="flex justify-between"><span>Change:</span><span>{formatCurrency(order.change_amount)}</span></div>}
        </div>

        {/* TIN / VAT */}
        {getSetting('tin') && (
          <div className="text-center text-xs text-muted-foreground">
            <p>TIN: {getSetting('tin')}</p>
            <p>{getSetting('vat_registered') === 'true' ? 'VAT Registered' : 'Non-VAT Registered'}</p>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground pt-2">
          {getSetting('receipt_footer', 'Thank you! ☕')}
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-4 w-full max-w-[360px]">
        <button onClick={onDone} className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-lg text-sm font-medium min-h-[44px] active:scale-[0.98] transition-transform">
          <RotateCcw className="w-4 h-4" /> New Order ({countdown}s)
        </button>
        <button onClick={() => navigate('/orders')} className="flex-1 flex items-center justify-center gap-2 py-3 border border-border rounded-lg text-sm font-medium min-h-[44px] active:scale-[0.98] transition-transform">
          <ClipboardList className="w-4 h-4" /> View Orders
        </button>
      </div>
    </div>
  )
}
