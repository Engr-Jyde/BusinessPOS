import { useState } from 'react'

export default function MenuItemForm({ item, categories, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: item?.name || '',
    category: item?.category || categories[0] || '',
    price: item?.price || '',
    description: item?.description || '',
    tags: item?.tags || '',
    is_available: item?.is_available ?? 1,
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, price: parseFloat(form.price), is_available: form.is_available ? 1 : 0 })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="text-sm font-medium">Name *</label>
        <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" />
      </div>
      <div>
        <label className="text-sm font-medium">Category *</label>
        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background">
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">Price *</label>
        <input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" />
      </div>
      <div>
        <label className="text-sm font-medium">Description</label>
        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" rows={2} />
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" id="avail" checked={!!form.is_available} onChange={e => setForm({ ...form, is_available: e.target.checked ? 1 : 0 })} />
        <label htmlFor="avail" className="text-sm">Available</label>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="button" onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm hover:bg-muted">Cancel</button>
        <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">{item ? 'Update' : 'Add'}</button>
      </div>
    </form>
  )
}
