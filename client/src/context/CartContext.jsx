import { createContext, useState, useCallback } from 'react'

export const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [orderType, setOrderType] = useState(null)
  const [tableNumber, setTableNumber] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerContact, setCustomerContact] = useState('')
  const [specialInstructions, setSpecialInstructions] = useState('')
  const [discount, setDiscount] = useState({ type: null, value: 0 })
  const [heldOrders, setHeldOrders] = useState([])

  const addItem = useCallback((menuItem) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === menuItem.id && !i.notes)
      if (existing) {
        return prev.map(i =>
          i === existing ? { ...i, quantity: i.quantity + 1 } : i
        )
      }
      return [...prev, { ...menuItem, quantity: 1, cartId: Date.now() }]
    })
  }, [])

  const removeItem = useCallback((cartId) => {
    setItems(prev => prev.filter(i => i.cartId !== cartId))
  }, [])

  const updateQuantity = useCallback((cartId, quantity) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter(i => i.cartId !== cartId))
    } else {
      setItems(prev => prev.map(i => i.cartId === cartId ? { ...i, quantity } : i))
    }
  }, [])

  const updateItemNotes = useCallback((cartId, notes) => {
    setItems(prev => prev.map(i => i.cartId === cartId ? { ...i, notes } : i))
  }, [])

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const discountAmount = discount.type === 'percentage'
    ? subtotal * (discount.value / 100)
    : discount.type === 'fixed'
      ? discount.value
      : 0

  const total = Math.max(0, subtotal - discountAmount)

  const clearCart = useCallback(() => {
    setItems([])
    setOrderType(null)
    setTableNumber('')
    setCustomerName('')
    setCustomerContact('')
    setSpecialInstructions('')
    setDiscount({ type: null, value: 0 })
  }, [])

  const holdOrder = useCallback(() => {
    if (items.length === 0) return
    const held = {
      id: Date.now(),
      items: [...items],
      orderType,
      tableNumber,
      customerName,
      timestamp: new Date().toISOString()
    }
    setHeldOrders(prev => [...prev, held])
    clearCart()
  }, [items, orderType, tableNumber, customerName, clearCart])

  const resumeOrder = useCallback((heldId) => {
    const held = heldOrders.find(o => o.id === heldId)
    if (!held) return
    setItems(held.items)
    setOrderType(held.orderType)
    setTableNumber(held.tableNumber || '')
    setCustomerName(held.customerName || '')
    setHeldOrders(prev => prev.filter(o => o.id !== heldId))
  }, [heldOrders])

  const removeHeldOrder = useCallback((heldId) => {
    setHeldOrders(prev => prev.filter(o => o.id !== heldId))
  }, [])

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{
      items, addItem, removeItem, updateQuantity, updateItemNotes,
      orderType, setOrderType, tableNumber, setTableNumber,
      customerName, setCustomerName, customerContact, setCustomerContact,
      specialInstructions, setSpecialInstructions,
      discount, setDiscount, subtotal, discountAmount, total, itemCount,
      clearCart, holdOrder, resumeOrder, removeHeldOrder, heldOrders
    }}>
      {children}
    </CartContext.Provider>
  )
}
