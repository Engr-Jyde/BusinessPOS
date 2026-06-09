import { formatCurrency } from '../../lib/utils'
import { Plus, Minus } from 'lucide-react'
import { useCart } from '../../hooks/useCart'

export default function MenuItemCard({ item, onAdd }) {
  const { items: cartItems, updateQuantity } = useCart()
  const cartItem = cartItems.find(i => i.id === item.id)
  const qty = cartItem?.quantity || 0

  return (
    <button
      onClick={() => !item.is_available ? null : onAdd(item)}
      disabled={!item.is_available}
      className={`flex flex-col bg-card border border-border rounded-lg overflow-hidden hover:shadow-md hover:border-primary/30 active:scale-[0.98] transition-all text-left relative ${!item.is_available ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
    >
      {/* Image */}
      <div className="w-full aspect-[16/9] bg-muted relative overflow-hidden">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-primary/10 flex items-center justify-center">
            <span className="text-2xl font-bold text-primary/60">{item.name.charAt(0)}</span>
          </div>
        )}
        {!item.is_available && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-xs font-medium text-white bg-black/60 px-2 py-1 rounded">Unavailable</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-2.5 flex-1 flex flex-col">
        <h3 className="text-xs sm:text-sm font-semibold text-foreground line-clamp-2 leading-tight">{item.name}</h3>
        <div className="flex items-center justify-between mt-auto pt-1.5">
          <span className="text-sm font-bold text-accent">{formatCurrency(item.price)}</span>
          {qty > 0 ? (
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button onClick={(e) => { e.stopPropagation(); updateQuantity(cartItem.cartId, qty - 1) }} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center min-h-[28px]">
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-xs font-bold w-5 text-center">{qty}</span>
              <button onClick={(e) => { e.stopPropagation(); updateQuantity(cartItem.cartId, qty + 1) }} className="w-7 h-7 rounded-full bg-primary flex items-center justify-center min-h-[28px]">
                <Plus className="w-3 h-3 text-primary-foreground" />
              </button>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center min-h-[32px] min-w-[32px]">
              <Plus className="w-4 h-4 text-primary-foreground" />
            </div>
          )}
        </div>
      </div>
    </button>
  )
}
