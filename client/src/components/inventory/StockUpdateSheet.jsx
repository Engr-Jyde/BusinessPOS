import { useState } from 'react'

export default function StockUpdateSheet({ item, onSubmit, onClose }) {
  const [action, setAction] = useState('add')
  const [qty, setQty] = useState('')
  const [note, setNote] = useState('')

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Current: {item.stock_qty} {item.unit}</p>
      <div className="flex gap-2">
        {['add', 'reduce', 'set'].map(a => (
          <button key={a} onClick={() => setAction(a)} className={`flex-1 py-2 rounded-lg text-sm capitalize border ${action === a ? 'border-primary bg-primary/10' : 'border-border'}`}>{a}</button>
        ))}
      </div>
      <input type="number" step="0.01" placeholder="Quantity" value={qty} onChange={e => setQty(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background" />
      <input type="text" placeholder="Note" value={note} onChange={e => setNote(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background" />
      <div className="flex gap-2">
        <button onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm">Cancel</button>
        <button onClick={() => onSubmit(action, qty, note)} disabled={!qty} className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50">Update</button>
      </div>
    </div>
  )
}
