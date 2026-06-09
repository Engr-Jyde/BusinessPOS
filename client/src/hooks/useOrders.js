import { useState, useCallback } from 'react'
import { api } from '../lib/api'

export function useOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchOrders = useCallback(async (params = {}) => {
    setLoading(true)
    try {
      const query = new URLSearchParams(params).toString()
      const data = await api.get(`/api/orders${query ? `?${query}` : ''}`)
      setOrders(data)
    } catch (err) {
      console.error('Failed to fetch orders:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const createOrder = useCallback(async (orderData) => {
    const data = await api.post('/api/orders', orderData)
    setOrders(prev => [data, ...prev])
    return data
  }, [])

  const getOrder = useCallback(async (id) => {
    return api.get(`/api/orders/${id}`)
  }, [])

  const voidOrder = useCallback(async (id, reason, voidedBy) => {
    const data = await api.put(`/api/orders/${id}/void`, { void_reason: reason, voided_by: voidedBy })
    setOrders(prev => prev.map(o => o.id === id ? data : o))
    return data
  }, [])

  return { orders, loading, fetchOrders, createOrder, getOrder, voidOrder }
}
