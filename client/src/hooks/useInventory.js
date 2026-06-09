import { useState, useCallback } from 'react'
import { api } from '../lib/api'

export function useInventory() {
  const [items, setItems] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchInventory = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.getInventory()
      setItems(data)
    } catch (err) {
      console.error('Failed to fetch inventory:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const createItem = useCallback(async (item) => {
    const data = await api.createInventoryItem(item)
    setItems(prev => [...prev, data])
    return data
  }, [])

  const updateItem = useCallback(async (id, item) => {
    const data = await api.updateInventoryItem(id, item)
    setItems(prev => prev.map(i => i.id === id ? data : i))
    return data
  }, [])

  const deleteItem = useCallback(async (id) => {
    await api.deleteInventoryItem(id)
    setItems(prev => prev.filter(i => i.id !== id))
  }, [])

  const updateStock = useCallback(async (id, stockData) => {
    const data = await api.updateStock(id, stockData)
    setItems(prev => prev.map(i => i.id === id ? data : i))
    return data
  }, [])

  const fetchLogs = useCallback(async () => {
    const data = await api.getInventoryLogs()
    setLogs(data)
  }, [])

  return { items, logs, loading, fetchInventory, createItem, updateItem, deleteItem, updateStock, fetchLogs }
}
