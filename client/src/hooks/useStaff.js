import { useState, useCallback } from 'react'
import { api } from '../lib/api'

export function useStaff() {
  const [staff, setStaff] = useState([])
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchStaff = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.getStaff()
      setStaff(data)
    } catch (err) {
      console.error('Failed to fetch staff:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const createStaff = useCallback(async (member) => {
    const data = await api.createStaff(member)
    setStaff(prev => [...prev, data])
    return data
  }, [])

  const updateStaff = useCallback(async (id, member) => {
    const data = await api.updateStaff(id, member)
    setStaff(prev => prev.map(s => s.id === id ? data : s))
    return data
  }, [])

  const deleteStaff = useCallback(async (id) => {
    await api.deleteStaff(id)
    setStaff(prev => prev.filter(s => s.id !== id))
  }, [])

  const fetchActivity = useCallback(async (limit = 50) => {
    const data = await api.getActivity(limit)
    setActivity(data)
  }, [])

  return { staff, activity, loading, fetchStaff, createStaff, updateStaff, deleteStaff, fetchActivity }
}
