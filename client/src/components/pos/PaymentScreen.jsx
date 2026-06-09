import { useState, useContext } from 'react'
import { useCart } from '../../hooks/useCart'
import { useOrders } from '../../hooks/useOrders'
import { AuthContext } from '../../context/AuthContext'
import { useSettings } from '../../hooks/useSettings'
import { formatCurrency } from '../../lib/utils'

const paymentMethods = [
  { id: 'cash', emoji: '💵', label: 'Cash' },
  { id: 'gcash', emoji: '📱', label: 'GCash' },
  { id: 'maya', emoji: '📱', label: 'Maya' },
]

const quickAmountButtons = [
  { label: 'Exact', getValue: (t) => t },
  { label: '₱100', getValue: () => 100 },
  { label: '₱200', getValue: () => 200 },
  { label: '₱500', getValue: () => 500 },
  { label: '₱1000', getValue: () => 1000 },
]

export default function PaymentScreen({ onComplete, onBack }) {
  const { items, orderType, tableNumber, customerName, customerContact, specialInstructions, discount, subtotal, discountAmount, total } = useCart()
  const { createOrder } = useOrders()
  const { user } = useContext(AuthContext)
  const { getSetting } = useSettings()
  const [method, setMethod] = useState(null)
  const [amountTendered, setAmountTendered] = useState('')
  const [processing, setProcessing] = useState(false)

  const isVat = getSetting('vat_registered') === 'true'
  const vatAmount = isVat ? total * 0.12 : 0
  const grandTotal = total + vatAmount
  const change = method === 'cash' ? Math.max(0, (parseFloat(amountTendered) || 0) - grandTotal) : 0
  const canPay = method && (method !== 'cash' || (parseFloat(amountTendered) || 0) >= grandTotal)

  const handlePay = async () => {
    if (!canPay || processing) return
    setProcessing(true)
    try {
      const orderData = {
        order_type: orderType || 'dine-in',
        table_number: tableNumber,
        customer_name: customerName,
        customer_contact: customerContact,
        special_instructions: specialInstructions,
        discount_type: discount.type,
        discount_value: discount.value,
        subtotal,
        vat_amount: vatAmount,
        total: grandTotal,
        payment_method: method,
        amount_tendered: method === 'cash' ? parseFloat(amountTendered) : grandTotal,
        change_amount: change,
        served_by: user?.name || 'Staff',
        items: items.map(i => ({
          menu_item_id: i.id,
          menu_item_name: i.name,
          menu_item_price: i.price,
          quantity: i.quantity,
          notes: i.notes || ''
        }))
      }
      const order = await createOrder(orderData)
      onComplete(order)
    } catch (err) {
      alert('Failed: ' + err.message)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-60px)] bg-background">
      {/* Header */}
      <div className="flex items-center px-4 py-3 border-b border-border">
        <button onClick={onBack} className="text-sm text-muted-foreground min-h-[44px] flex items-center">← Back</button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Total */}
        <div className="text-center py-4">
          <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
          <p className="text-4xl font-bold text-primary">{formatCurrency(grandTotal)}</p>
        </div>

        {/* Payment methods */}
        <div>
          <p className="text-sm font-medium mb-2">Payment Method</p>
          <div className="grid grid-cols-3 gap-3">
            {paymentMethods.map(({ id, emoji, label }) => (
              <button
                key={id}
                onClick={() => setMethod(id)}
                className={`flex flex-col items-center gap-1.5 p-4 rounded-lg border-2 transition-all min-h-[44px] ${
                  method === id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
                }`}
              >
                <span className="text-xl">{emoji}</span>
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Cash input */}
        {method === 'cash' && (
          <div className="space-y-3">
            <p className="text-sm font-medium">Amount Received</p>
            <input
              type="number"
              value={amountTendered}
              onChange={e => setAmountTendered(e.target.value)}
              className="w-full p-4 border border-border rounded-lg text-2xl font-mono bg-background text-center min-h-[56px]"
              placeholder="₱0.00"
            />
            <div className="flex gap-2 flex-wrap">
              {quickAmountButtons.map(({ label, getValue }) => (
                <button
                  key={label}
                  onClick={() => setAmountTendered(String(getValue(grandTotal)))}
                  className="px-3 py-2 text-xs border border-border rounded-lg hover:bg-muted min-h-[44px] active:scale-[0.98] transition-all"
                >
                  {label}
                </button>
              ))}
            </div>
            {parseFloat(amountTendered) >= grandTotal && (
              <p className="text-center text-lg font-bold text-green-600">
                Change: {formatCurrency(change)}
              </p>
            )}
          </div>
        )}

        {/* Digital payment */}
        {(method === 'gcash' || method === 'maya') && (
          <div className="text-center py-6 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">QR Code / Payment Reference</p>
            <div className="w-32 h-32 bg-border rounded-lg mx-auto mt-3 flex items-center justify-center">
              <span className="text-xs text-muted-foreground">QR Placeholder</span>
            </div>
          </div>
        )}
      </div>

      {/* Confirm button */}
      <div className="p-4 border-t border-border">
        <button
          onClick={handlePay}
          disabled={!canPay || processing}
          className="w-full py-3.5 bg-primary text-primary-foreground rounded-lg font-medium text-sm min-h-[44px] disabled:opacity-40 active:scale-[0.98] transition-all"
        >
          {processing ? 'Processing...' : method === 'cash' ? `Confirm · ${formatCurrency(grandTotal)}` : 'Mark as Paid'}
        </button>
      </div>
    </div>
  )
}
