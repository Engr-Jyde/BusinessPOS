import { useEffect, useState } from 'react'
import { useStaff } from '../hooks/useStaff'
import { Plus, Edit2, Trash2, Users } from 'lucide-react'
import ConfirmDialog from '../components/shared/ConfirmDialog'
import EmptyState from '../components/shared/EmptyState'
import StatusBadge from '../components/shared/StatusBadge'

export default function StaffPage() {
  const { staff, loading, fetchStaff, createStaff, updateStaff, deleteStaff } = useStaff()
  const [showForm, setShowForm] = useState(false)
  const [editMember, setEditMember] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  useEffect(() => { fetchStaff() }, [fetchStaff])

  const handleSubmit = async (data) => {
    if (editMember) {
      await updateStaff(editMember.id, data)
    } else {
      await createStaff(data)
    }
    setShowForm(false)
    setEditMember(null)
  }

  const handleDelete = async () => {
    await deleteStaff(deleteId)
    setDeleteId(null)
  }

  return (
    <div className="p-4 pb-20 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Staff</h2>
        <button onClick={() => { setEditMember(null); setShowForm(true) }} className="flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Add Staff
        </button>
      </div>

      {staff.length === 0 ? (
        <EmptyState icon={Users} title="No staff members" description="Add your team" />
      ) : (
        <div className="space-y-2">
          {staff.map(member => (
            <div key={member.id} className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ backgroundColor: member.avatar_color }}>
                {member.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium">{member.name}</h3>
                  <StatusBadge status={member.is_active ? 'active' : 'inactive'} />
                </div>
                <p className="text-xs text-muted-foreground capitalize">{member.role}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditMember(member); setShowForm(true) }} className="p-2 hover:bg-muted rounded-lg">
                  <Edit2 className="w-4 h-4 text-muted-foreground" />
                </button>
                <button onClick={() => setDeleteId(member.id)} className="p-2 hover:bg-muted rounded-lg">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && <StaffFormModal member={editMember} onSubmit={handleSubmit} onClose={() => { setShowForm(false); setEditMember(null) }} />}
      <ConfirmDialog open={!!deleteId} title="Delete Staff" description="This will remove the staff member." variant="destructive" confirmText="Delete" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  )
}

function StaffFormModal({ member, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: member?.name || '',
    role: member?.role || 'staff',
    passcode: '',
    avatar_color: member?.avatar_color || '#2C1A0E',
    is_active: member?.is_active ?? 1,
  })
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const data = { ...form, is_active: form.is_active ? 1 : 0 }
      if (!member && !data.passcode) {
        setError('Passcode is required for new staff')
        return
      }
      if (!data.passcode) delete data.passcode
      await onSubmit(data)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl p-6 max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold mb-4">{member ? 'Edit' : 'Add'} Staff</h3>
        {error && <p className="text-sm text-destructive mb-3">{error}</p>}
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
          <div className="flex items-center gap-2">
            <input type="checkbox" id="active" checked={!!form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })} />
            <label htmlFor="active" className="text-sm">Active</label>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm hover:bg-muted">Cancel</button>
            <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">{member ? 'Update' : 'Add'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
