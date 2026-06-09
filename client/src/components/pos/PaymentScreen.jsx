import { useState, useContext } from 'react'
import { useCart } from '../../hooks/useCart'
import { useOrders } from '../../hooks/useOrders'
import { AuthContext } from '../../context/AuthContext'
import { useSettings } from '../../hooks/useSettings'
import { formatCurrency } from '../../lib/utils'
import { CreditCard, Banknote, Smartphone } from 'lucide-react'

const paymentMethods = [
  { id: 'cash', label: 'Cash', icon: Banknote },
  { id: 'gcash', label: 'GCash', icon: Smartphone },
  { id: 'maya', label: 'Maya', icon: CreditCard },
]

export default function PaymentScreen({ onComplete, onBack }) {
  const { items, orderType, tableNumber, customerName, customerContact, specialInstructions, discount, subtotal, discountAmount, total } = useCart()
  const { createOrder } = useOrders()
  const { user } = useContext(AuthContext)
  const { getSetting } = useSettings()
  const [method, setMethod] = useState('cash')
  const [amountTendered, setAmountTendered] = useState('')
  const [processing, setProcessing] = useState(false)

  const isVatRegistered = getSetting('vat_registered') === 'true'
  const vatAmount = isVatRegistered ? total * 0.12 : 0
  const grandTotal = total + vatAmount

  const change = method === 'cash' ? Math.max(0, (parseFloat(amountTendered) || 0) - grandTotal) : 0
  const canPay = method !== 'cash' || (parseFloat(amountTendered) || 0) >= grandTotal

  const quickAmounts = [grandTotal, Math.ceil(grandTotal / 50) * 50, Math.ceil(grandTotal / 100) * 100, Math.ceil(grandTotal / 500) * 500].filter((v, i, a) => a.indexOf(v) === i && v >= grandTotal)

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
      alert('Failed to create order: ' + err.message)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="flex flex-col h-full p-4">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground">← Back</button>
        <h2 className="text-lg font-semibold">Payment</h2>
        <div />
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto">
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex justify-between text-sm mb-1">
            <span>Subtotal ({items.length} items)</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-sm text-green-600 mb-1">
              <span>Discount</span>
              <span>-{formatCurrency(discountAmount)}</span>
            </div>
          )}
          {vatAmount > 0 && (
            <div className="flex justify-between text-sm mb-1">
              <span>VAT (12%)</span>
              <span>{formatCurrency(vatAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
            <span>Total</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Payment Method</label>
          <div className="grid grid-cols-3 gap-2">
            {paymentMethods.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setMethod(id)}
                className={`flex flex-col items-center gap-1 p-3 rounded-lg border transition-all ${
                  method === id ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/30'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {method === 'cash' && (
          <div>
            <label className="text-sm font-medium mb-2 block">Amount Tendered</label>
            <input
              type="number"
              value={amountTendered}
              onChange={e => setAmountTendered(e.target.value)}
              className="w-full p-3 border border-border rounded-lg text-lg font-mono bg-background"
              placeholder="0.00"
            />
            <div className="flex gap-2 mt-2 flex-wrap">
              {quickAmounts.map(amt => (
                <button
                  key={amt}
                  onClick={() => setAmountTendered(String(amt))}
                  className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-muted"
                >
                  {formatCurrency(amt)}
                </button>
              ))}
            </div>
            {parseFloat(amountTendered) >= grandTotal && (
              <p className="text-sm mt-2 text-green-600 font-medium">
                Change: {formatCurrency(change)}
              </p>
            )}
          </div>
        )}
      </div>

      <button
        onClick={handlePay}
        disabled={!canPay || processing}
        className="mt-4 w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {processing ? 'Processing...' : `Pay ${formatCurrency(grandTotal)}`}
      </button>
    </div>
  )
}
