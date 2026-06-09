import { useState } from 'react'
import { useCart } from '../../hooks/useCart'
import { useSettings } from '../../hooks/useSettings'
import { Store, ShoppingBag, Truck } from 'lucide-react'

const typeConfig = {
  'dine-in': { icon: Store, emoji: '🍽️', label: 'Dine-in' },
  'takeout': { icon: ShoppingBag, emoji: '🥡', label: 'Takeout' },
  'delivery': { icon: Truck, emoji: '🛵', label: 'Delivery' },
}

export default function OrderTypeModal({ open, onClose }) {
  const { setOrderType, setTableNumber, setCustomerName, setCustomerContact } = useCart()
  const { getSetting } = useSettings()
  const [selected, setSelected] = useState(null)
  const [table, setTable] = useState('')
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')

  if (!open) return null

  const orderTypes = getSetting('order_types', 'dine-in,takeout,delivery').split(',').map(t => t.trim())
  const showTable = getSetting('enable_table_numbers') === 'true'
  const showDelivery = getSetting('enable_delivery_fields') === 'true'

  const canContinue = () => {
    if (!selected) return false
    if (selected === 'dine-in' && showTable && !table) return false
    if (selected === 'delivery' && showDelivery && (!name || !contact)) return false
    return true
  }

  const handleContinue = () => {
    setOrderType(selected)
    if (selected === 'dine-in') setTableNumber(table)
    if (selected === 'delivery') {
      setCustomerName(name)
      setCustomerContact(contact)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-card rounded-xl shadow-xl p-6 max-w-sm w-full mx-4">
        <h2 className="text-lg font-semibold text-center mb-5">Select Order Type</h2>

        <div className="grid grid-cols-3 gap-3 mb-5">
          {orderTypes.map(type => {
            const config = typeConfig[type] || { emoji: '📋', label: type }
            return (
              <button
                key={type}
                onClick={() => setSelected(type)}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all min-h-[44px] ${
                  selected === type ? 'border-primary bg-primary/5 shadow-md' : 'border-border hover:border-primary/30'
                }`}
              >
                <span className="text-2xl">{config.emoji}</span>
                <span className="text-xs font-medium capitalize">{config.label}</span>
              </button>
            )
          })}
        </div>

        {/* Conditional fields */}
        {selected === 'dine-in' && showTable && (
          <div className="mb-4">
            <label className="text-sm font-medium mb-1 block">Table Number</label>
            <input type="text" value={table} onChange={e => setTable(e.target.value)} placeholder="e.g. 3" className="w-full px-3 py-2.5 text-sm border border-border rounded-lg bg-background min-h-[44px]" />
          </div>
        )}

        {selected === 'delivery' && showDelivery && (
          <div className="space-y-3 mb-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Customer Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Customer name" className="w-full px-3 py-2.5 text-sm border border-border rounded-lg bg-background min-h-[44px]" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Contact Number</label>
              <input type="tel" value={contact} onChange={e => setContact(e.target.value)} placeholder="09xx xxx xxxx" className="w-full px-3 py-2.5 text-sm border border-border rounded-lg bg-background min-h-[44px]" />
            </div>
          </div>
        )}

        <button
          onClick={handleContinue}
          disabled={!canContinue()}
          className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium text-sm min-h-[44px] disabled:opacity-40 active:scale-[0.98] transition-all"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
