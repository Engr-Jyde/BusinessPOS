import { useState } from 'react'

export default function BusinessSettings({ settings, updateSettings }) {
  const [form, setForm] = useState({
    business_name: settings.business_name || '',
    tagline: settings.tagline || '',
    address: settings.address || '',
    contact_number: settings.contact_number || '',
    business_initial: settings.business_initial || '',
  })

  const save = () => updateSettings(form)

  return (
    <div className="space-y-3">
      <div><label className="text-sm font-medium">Business Name</label><input type="text" value={form.business_name} onChange={e => setForm({ ...form, business_name: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div><label className="text-sm font-medium">Tagline</label><input type="text" value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div><label className="text-sm font-medium">Address</label><input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div><label className="text-sm font-medium">Contact</label><input type="text" value={form.contact_number} onChange={e => setForm({ ...form, contact_number: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div><label className="text-sm font-medium">Business Initial</label><input type="text" value={form.business_initial} onChange={e => setForm({ ...form, business_initial: e.target.value })} maxLength={2} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium mt-2">Save</button>
    </div>
  )
}
