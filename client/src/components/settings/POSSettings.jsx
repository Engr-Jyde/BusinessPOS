import { useState } from 'react'

export default function POSSettings({ settings, updateSettings }) {
  const [form, setForm] = useState({
    order_types: settings.order_types || 'dine-in,takeout,delivery',
    enable_table_numbers: settings.enable_table_numbers || 'true',
    enable_delivery_fields: settings.enable_delivery_fields || 'true',
    enable_discount: settings.enable_discount || 'true',
    enable_order_hold: settings.enable_order_hold || 'true',
    receipt_clear_timer: settings.receipt_clear_timer || '60',
  })

  const save = () => updateSettings(form)

  return (
    <div className="space-y-3">
      <div><label className="text-sm font-medium">Order Types</label><input type="text" value={form.order_types} onChange={e => setForm({ ...form, order_types: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div><label className="text-sm font-medium">Receipt Clear Timer (s)</label><input type="number" value={form.receipt_clear_timer} onChange={e => setForm({ ...form, receipt_clear_timer: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium mt-2">Save</button>
    </div>
  )
}
