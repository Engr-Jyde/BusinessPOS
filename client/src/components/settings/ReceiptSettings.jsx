import { useState } from 'react'

export default function ReceiptSettings({ settings, updateSettings }) {
  const [form, setForm] = useState({
    tin: settings.tin || '',
    vat_registered: settings.vat_registered || 'false',
    receipt_footer: settings.receipt_footer || '',
  })

  const save = () => updateSettings(form)

  return (
    <div className="space-y-3">
      <div><label className="text-sm font-medium">TIN</label><input type="text" value={form.tin} onChange={e => setForm({ ...form, tin: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div>
        <label className="text-sm font-medium">VAT Registered</label>
        <select value={form.vat_registered} onChange={e => setForm({ ...form, vat_registered: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background">
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">Receipt Footer</label>
        <textarea value={form.receipt_footer} onChange={e => setForm({ ...form, receipt_footer: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" rows={2} />
      </div>
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium mt-2">Save</button>
    </div>
  )
}
