import { useState, useCallback } from 'react'
import { api } from '../lib/api'

export function useMenu() {
  const [menuItems, setMenuItems] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchMenu = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.get('/api/menu')
      setMenuItems(data)
    } catch (err) {
      console.error('Failed to fetch menu:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const createMenuItem = useCallback(async (item) => {
    const data = await api.post('/api/menu', item)
    setMenuItems(prev => [...prev, data])
    return data
  }, [])

  const updateMenuItem = useCallback(async (id, item) => {
    const data = await api.put(`/api/menu/${id}`, item)
    setMenuItems(prev => prev.map(i => i.id === id ? data : i))
    return data
  }, [])

  const deleteMenuItem = useCallback(async (id) => {
    await api.delete(`/api/menu/${id}`)
    setMenuItems(prev => prev.filter(i => i.id !== id))
  }, [])

  return { menuItems, loading, fetchMenu, createMenuItem, updateMenuItem, deleteMenuItem }
}
