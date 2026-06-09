import { useState } from 'react'

export default function CategorySettings({ settings, updateSettings, getCategories }) {
  const [categories, setCategories] = useState((getCategories?.() || []).join(', '))

  const save = () => updateSettings({ categories: categories.split(',').map(c => c.trim()).filter(Boolean).join(',') })

  return (
    <div className="space-y-3">
      <div>
        <label className="text-sm font-medium">Categories (comma-separated)</label>
        <textarea value={categories} onChange={e => setCategories(e.target.value)} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" rows={3} />
      </div>
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Save</button>
    </div>
  )
}
