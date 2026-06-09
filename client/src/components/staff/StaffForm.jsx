import { useState } from 'react'

export default function StaffForm({ member, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: member?.name || '',
    role: member?.role || 'staff',
    passcode: '',
    avatar_color: member?.avatar_color || '#2C1A0E',
    is_active: member?.is_active ?? 1,
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = { ...form, is_active: form.is_active ? 1 : 0 }
    if (!data.passcode) delete data.passcode
    onSubmit(data)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div><label className="text-sm font-medium">Name *</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" /></div>
      <div><label className="text-sm font-medium">Role *</label>
        <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background">
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div><label className="text-sm font-medium">Passcode {member ? '(leave empty to keep)' : '*'}</label><input type="text" value={form.passcode} onChange={e => setForm({ ...form, passcode: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background font-mono" maxLength={6} /></div>
      <div><label className="text-sm font-medium">Avatar Color</label><input type="color" value={form.avatar_color} onChange={e => setForm({ ...form, avatar_color: e.target.value })} className="w-full mt-1 h-10 border border-border rounded-lg" /></div>
      <div className="flex gap-2 pt-2">
        <button type="button" onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm hover:bg-muted">Cancel</button>
        <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">{member ? 'Update' : 'Add'}</button>
      </div>
    </form>
  )
}
