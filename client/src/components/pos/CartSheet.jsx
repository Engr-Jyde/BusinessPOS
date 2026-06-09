import { useCart } from '../../hooks/useCart'
import { formatCurrency } from '../../lib/utils'
import { Minus, Plus, X, Trash2, ShoppingBag } from 'lucide-react'
import EmptyState from '../shared/EmptyState'

export default function CartSheet({ onCheckout }) {
  const { items, updateQuantity, removeItem, subtotal, discountAmount, total, itemCount, clearCart } = useCart()

  if (items.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <EmptyState icon={ShoppingBag} title="Cart is empty" description="Add items from the menu" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-3 border-b border-border">
        <h3 className="font-semibold text-sm">Cart ({itemCount})</h3>
        <button onClick={clearCart} className="text-xs text-destructive hover:underline flex items-center gap-1">
          <Trash2 className="w-3 h-3" /> Clear
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {items.map(item => (
          <div key={item.cartId} className="flex items-center gap-2 bg-muted/50 rounded-lg p-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{item.name}</p>
              <p className="text-xs text-muted-foreground">{formatCurrency(item.price)}</p>
              {item.notes && <p className="text-xs text-muted-foreground italic mt-0.5">{item.notes}</p>}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => updateQuantity(item.cartId, item.quantity - 1)} className="w-6 h-6 rounded bg-background border border-border flex items-center justify-center hover:bg-muted">
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
              <button onClick={() => updateQuantity(item.cartId, item.quantity + 1)} className="w-6 h-6 rounded bg-background border border-border flex items-center justify-center hover:bg-muted">
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <div className="text-right min-w-[60px]">
              <p className="text-sm font-medium">{formatCurrency(item.price * item.quantity)}</p>
            </div>
            <button onClick={() => removeItem(item.cartId)} className="text-muted-foreground hover:text-destructive">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="p-3 pb-6 border-t border-border space-y-2">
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
        <div className="flex justify-between text-base font-bold border-t border-border pt-2">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
        <button
          onClick={onCheckout}
          className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors"
        >
          Proceed to Payment
        </button>
      </div>
    </div>
  )
}
