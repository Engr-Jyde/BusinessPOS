import { Edit2, Trash2 } from 'lucide-react'
import StatusBadge from '../shared/StatusBadge'

export default function StaffList({ staff, onEdit, onDelete }) {
  return (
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
            <button onClick={() => onEdit(member)} className="p-2 hover:bg-muted rounded-lg"><Edit2 className="w-4 h-4 text-muted-foreground" /></button>
            <button onClick={() => onDelete(member.id)} className="p-2 hover:bg-muted rounded-lg"><Trash2 className="w-4 h-4 text-destructive" /></button>
          </div>
        </div>
      ))}
    </div>
  )
}
