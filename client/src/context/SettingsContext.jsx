import { createContext, useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import { applyTheme } from '../lib/theme'
import { loadFont } from '../lib/fonts'

export const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)

  const fetchSettings = useCallback(async () => {
    try {
      const data = await api.get('/api/settings')
      setSettings(data)
      applyTheme(data)
      if (data.theme_font_family) loadFont(data.theme_font_family)
    } catch (err) {
      console.error('Failed to load settings:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const updateSettings = useCallback(async (newSettings) => {
    await api.put('/api/settings', newSettings)
    const merged = { ...settings, ...newSettings }
    setSettings(merged)
    applyTheme(merged)
    if (newSettings.theme_font_family) loadFont(newSettings.theme_font_family)
  }, [settings])

  const getSetting = useCallback((key, defaultValue = '') => {
    return settings[key] ?? defaultValue
  }, [settings])

  const getCategories = useCallback(() => {
    const cats = settings.categories || 'Food,Drinks,Snacks,Others'
    return cats.split(',').map(c => c.trim()).filter(Boolean)
  }, [settings])

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings, getSetting, getCategories, fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}
