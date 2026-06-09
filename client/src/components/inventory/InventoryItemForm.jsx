import { useState } from 'react'

export default function InventoryItemForm({ item, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: item?.name || '',
    unit: item?.unit || 'pcs',
    stock_qty: item?.stock_qty || 0,
    min_threshold: item?.min_threshold || 0,
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div><label className="text-sm font-medium">Name *</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div><label className="text-sm font-medium">Unit *</label><input type="text" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} required className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      {!item && <div><label className="text-sm font-medium">Initial Stock</label><input type="number" step="0.01" value={form.stock_qty} onChange={e => setForm({ ...form, stock_qty: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>}
      <div><label className="text-sm font-medium">Min Threshold</label><input type="number" step="0.01" value={form.min_threshold} onChange={e => setForm({ ...form, min_threshold: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div className="flex gap-2 pt-2">
        <button type="button" onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm hover:bg-muted">Cancel</button>
        <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">{item ? 'Update' : 'Add'}</button>
      </div>
    </form>
  )
}
