import { useState } from 'react'
import { useCart } from '../../hooks/useCart'
import { useSettings } from '../../hooks/useSettings'
import { formatCurrency } from '../../lib/utils'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import EmptyState from '../shared/EmptyState'

export default function CartSheet({ onCheckout }) {
  const {
    items, updateQuantity, removeItem, updateItemNotes,
    subtotal, discountAmount, total, itemCount, clearCart,
    orderType, tableNumber, customerName,
    discount, setDiscount
  } = useCart()
  const { getSetting } = useSettings()
  const [specialInstructions, setSpecialInstructions] = useState('')
  const enableDiscount = getSetting('enable_discount') === 'true'
  const isVat = getSetting('vat_registered') === 'true'
  const vatAmount = isVat ? total * 0.12 : 0

  if (items.length === 0) {
    return (
      <div className="p-6">
        <EmptyState icon={ShoppingBag} title="Cart is empty" description="Add items from the menu" />
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-base">Your Order</h3>
        <button onClick={clearCart} className="text-xs text-muted-foreground hover:text-destructive min-h-[44px] px-2 flex items-center">
          Clear all
        </button>
      </div>

      {/* Order info */}
      <div className="px-4 py-2 border-b border-border">
        <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium capitalize">
          {orderType}{tableNumber ? ` · Table ${tableNumber}` : ''}{customerName ? ` · ${customerName}` : ''}
        </span>
      </div>

      {/* Items */}
      <div className="px-4 py-3 space-y-3">
        {items.map(item => (
          <div key={item.cartId} className="flex gap-3 pb-3 border-b border-border last:border-0">
            <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center shrink-0 overflow-hidden">
              {item.image ? (
                <img src={item.image} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs font-bold text-muted-foreground">{item.name.charAt(0)}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{item.name}</p>
              <input
                type="text"
                placeholder="Add notes (e.g. no sugar)"
                value={item.notes || ''}
                onChange={e => updateItemNotes(item.cartId, e.target.value)}
                className="w-full text-xs text-muted-foreground mt-0.5 bg-transparent border-0 p-0 focus:outline-none placeholder:text-muted-foreground/50"
              />
              <div className="flex items-center gap-2 mt-1.5">
                <button onClick={() => updateQuantity(item.cartId, item.quantity - 1)} className="w-7 h-7 rounded-full border border-border flex items-center justify-center min-h-[28px]">
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-sm font-medium w-5 text-center">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.cartId, item.quantity + 1)} className="w-7 h-7 rounded-full border border-border flex items-center justify-center min-h-[28px]">
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-bold">{formatCurrency(item.price * item.quantity)}</p>
              <button onClick={() => removeItem(item.cartId)} className="mt-1 p-1 text-destructive hover:bg-destructive/10 rounded">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Discount */}
      {enableDiscount && (
        <div className="px-4 py-3 border-t border-border">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium">Discount</span>
            <div className="flex rounded-lg border border-border overflow-hidden">
              <button onClick={() => setDiscount({ type: 'percentage', value: discount.value })} className={`px-3 py-1 text-xs min-h-[32px] ${discount.type === 'percentage' ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>%</button>
              <button onClick={() => setDiscount({ type: 'fixed', value: discount.value })} className={`px-3 py-1 text-xs min-h-[32px] ${discount.type === 'fixed' ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>₱</button>
            </div>
          </div>
          {discount.type && (
            <input
              type="number"
              value={discount.value || ''}
              onChange={e => setDiscount({ ...discount, value: parseFloat(e.target.value) || 0 })}
              placeholder={discount.type === 'percentage' ? 'Percentage' : 'Amount'}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background min-h-[44px]"
            />
          )}
        </div>
      )}

      {/* Summary */}
      <div className="px-4 py-3 border-t border-border space-y-1.5">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Discount</span>
            <span>-{formatCurrency(discountAmount)}</span>
          </div>
        )}
        {isVat && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">VAT 12%</span>
            <span>{formatCurrency(vatAmount)}</span>
          </div>
        )}
        <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
          <span>TOTAL</span>
          <span className="text-primary">{formatCurrency(total + vatAmount)}</span>
        </div>
      </div>

      {/* Checkout button */}
      <div className="px-4 pb-6 pt-2">
        <button
          onClick={onCheckout}
          className="w-full py-3.5 bg-primary text-primary-foreground rounded-lg font-medium text-sm min-h-[44px] active:scale-[0.98] transition-transform"
        >
          Proceed to Payment →
        </button>
      </div>
    </div>
  )
}
