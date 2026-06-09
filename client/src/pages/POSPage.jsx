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
import { ShoppingCart, Search, X, Pause } from 'lucide-react'

export default function POSPage() {
  const { menuItems, fetchMenu } = useMenu()
  const { addItem, orderType, itemCount, total, heldOrders } = useCart()
  const { getCategories, getSetting } = useSettings()
  const [category, setCategory] = useState('All')
  const [screen, setScreen] = useState('menu')
  const [showOrderType, setShowOrderType] = useState(false)
  const [completedOrder, setCompletedOrder] = useState(null)
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [showCart, setShowCart] = useState(false)

  useEffect(() => { fetchMenu() }, [fetchMenu])

  // Show order type modal on first load if no order type selected
  useEffect(() => {
    if (!orderType && screen === 'menu') {
      setShowOrderType(true)
    }
  }, [])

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

  const handleCheckout = () => { setShowCart(false); setScreen('payment') }
  const handlePaymentComplete = (order) => { setCompletedOrder(order); setScreen('receipt') }
  const handleDone = () => { setScreen('menu'); setCompletedOrder(null); setShowOrderType(true) }

  if (screen === 'payment') {
    return <PaymentScreen onComplete={handlePaymentComplete} onBack={() => setScreen('menu')} />
  }
  if (screen === 'receipt' && completedOrder) {
    return <ReceiptScreen order={completedOrder} onDone={handleDone} />
  }

  const enableHold = getSetting('enable_order_hold') === 'true'
  const formatCurrency = (amt) => `₱${Number(amt || 0).toFixed(2)}`

  return (
    <div className="flex flex-col h-[calc(100vh-60px)]">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-xs font-bold text-primary-foreground">{getSetting('business_initial', 'F')}</span>
          </div>
          {orderType && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium capitalize">
              {orderType}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {enableHold && heldOrders.length > 0 && (
            <span className="text-xs text-muted-foreground mr-1">{heldOrders.length} held</span>
          )}
          <button onClick={() => setShowSearch(!showSearch)} className="p-2 rounded-lg hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center">
            {showSearch ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>
          {enableHold && (
            <button onClick={() => {}} className="p-2 rounded-lg hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center">
              <Pause className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Search bar */}
      {showSearch && (
        <div className="px-3 py-2 border-b border-border bg-card">
          <input
            type="text"
            placeholder="Search menu items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoFocus
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      )}

      {/* Held orders tabs */}
      {enableHold && heldOrders.length > 0 && <OrderHoldTabs />}

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        <CategorySidebar categories={categories} selected={category} onSelect={setCategory} />
        <div className="flex-1 overflow-y-auto">
          <MenuGrid items={filteredItems} onAddToCart={handleAddItem} />
        </div>
      </div>

      {/* Bottom bar - cart summary */}
      {itemCount > 0 && (
        <div className="fixed bottom-[60px] left-0 right-0 z-30 bg-card border-t border-border shadow-lg px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-medium">{itemCount} items · {formatCurrency(total)}</span>
          <button
            onClick={() => setShowCart(true)}
            className="px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium min-h-[44px] active:scale-[0.98] transition-transform"
          >
            View Order →
          </button>
        </div>
      )}

      {/* Cart Sheet */}
      {showCart && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowCart(false)}>
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] bg-card rounded-t-xl overflow-hidden flex flex-col animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-border rounded-full mx-auto mt-3 mb-1" />
            <div className="flex-1 overflow-y-auto pb-4">
              <CartSheet onCheckout={handleCheckout} />
            </div>
          </div>
        </div>
      )}

      <OrderTypeModal open={showOrderType} onClose={() => setShowOrderType(false)} />
    </div>
  )
}
