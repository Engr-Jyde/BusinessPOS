import { useCart } from '../../hooks/useCart'
import { useSettings } from '../../hooks/useSettings'
import { Store, ShoppingBag, Truck } from 'lucide-react'

const typeIcons = {
  'dine-in': Store,
  'takeout': ShoppingBag,
  'delivery': Truck,
}

export default function OrderTypeModal({ open, onClose }) {
  const { setOrderType, setTableNumber, setCustomerName } = useCart()
  const { getSetting } = useSettings()

  if (!open) return null

  const orderTypes = getSetting('order_types', 'dine-in,takeout,delivery').split(',').map(t => t.trim())

  const handleSelect = (type) => {
    setOrderType(type)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl p-6 max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-semibold text-center mb-4">Order Type</h2>
        <div className="grid grid-cols-1 gap-3">
          {orderTypes.map(type => {
            const Icon = typeIcons[type] || Store
            return (
              <button
                key={type}
                onClick={() => handleSelect(type)}
                className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
              >
                <Icon className="w-6 h-6 text-primary" />
                <span className="text-sm font-medium capitalize">{type}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
