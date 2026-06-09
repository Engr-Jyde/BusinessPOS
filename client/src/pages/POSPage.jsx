import { useState, useEffect, useMemo } from 'react'
import { useMenu } from '../hooks/useMenu'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSettings'
import CategorySidebar from '../components/pos/CategorySidebar'
import MenuGrid from '../components/pos/MenuGrid'
import CartSheet from '../components/pos/CartSheet'
import PaymentScreen from '../components/pos/PaymentScreen'
import ReceiptScreen from '../components/pos/ReceiptScreen'
import OrderTypeModal from '../components/pos/OrderTypeModal'
import OrderHoldTabs from '../components/pos/OrderHoldTabs'
import { ShoppingCart } from 'lucide-react'

export default function POSPage() {
  const { menuItems, fetchMenu } = useMenu()
  const { addItem, orderType, itemCount } = useCart()
  const { getCategories, getSetting } = useSettings()
  const [category, setCategory] = useState('All')
  const [screen, setScreen] = useState('menu') // menu | cart | payment | receipt
  const [showOrderType, setShowOrderType] = useState(false)
  const [completedOrder, setCompletedOrder] = useState(null)
  const [search, setSearch] = useState('')

  useEffect(() => { fetchMenu() }, [fetchMenu])

  const categories = getCategories()

  const filteredItems = useMemo(() => {
    let items = menuItems.filter(i => i.is_available)
    if (category !== 'All') items = items.filter(i => i.category === category)
    if (search) items = items.filter(i => i.name.toLowerCase().includes(search.toLowerCase()))
    return items
  }, [menuItems, category, search])

  const handleAddItem = (item) => {
    if (!orderType) {
      setShowOrderType(true)
      return
    }
    addItem(item)
  }

  const handleCheckout = () => setScreen('payment')
  const handlePaymentComplete = (order) => {
    setCompletedOrder(order)
    setScreen('receipt')
  }
  const handleDone = () => {
    setScreen('menu')
    setCompletedOrder(null)
  }

  if (screen === 'payment') {
    return <PaymentScreen onComplete={handlePaymentComplete} onBack={() => setScreen('menu')} />
  }

  if (screen === 'receipt' && completedOrder) {
    return <ReceiptScreen order={completedOrder} onDone={handleDone} />
  }

  const enableHold = getSetting('enable_order_hold') === 'true'

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]">
      {/* Search bar */}
      <div className="p-3 border-b border-border">
        <input
          type="text"
          placeholder="Search menu..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: categories + menu */}
        <div className="flex flex-1 overflow-hidden">
          <CategorySidebar categories={categories} selected={category} onSelect={setCategory} />
          <div className="flex-1 overflow-y-auto">
            <MenuGrid items={filteredItems} onAddToCart={handleAddItem} />
          </div>
        </div>

        {/* Right: cart panel (hidden on mobile, shown on md+) */}
        <div className="hidden md:flex md:flex-col md:w-80 border-l border-border">
          <CartSheet onCheckout={handleCheckout} />
          {enableHold && <OrderHoldTabs />}
        </div>
      </div>

      {/* Mobile cart button */}
      <div className="md:hidden fixed bottom-16 right-4 z-30">
        {itemCount > 0 && (
          <button
            onClick={() => setScreen(screen === 'cart' ? 'menu' : 'cart')}
            className="flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-full shadow-lg"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="text-sm font-medium">{itemCount} items</span>
          </button>
        )}
      </div>

      {/* Mobile cart screen overlay */}
      {screen === 'cart' && (
        <div className="md:hidden fixed inset-0 z-40 bg-background flex flex-col">
          <div className="flex items-center justify-between p-3 border-b">
            <button onClick={() => setScreen('menu')} className="text-sm text-muted-foreground">← Back</button>
            <h2 className="font-semibold">Your Cart</h2>
            <div />
          </div>
          <div className="flex-1 pb-20">
            <CartSheet onCheckout={handleCheckout} />
          </div>
        </div>
      )}

      <OrderTypeModal open={showOrderType} onClose={() => setShowOrderType(false)} />
    </div>
  )
}
