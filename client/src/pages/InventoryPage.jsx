import { useEffect, useState } from 'react'
import { useInventory } from '../hooks/useInventory'
import { Plus, Edit2, Trash2, Package, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import ConfirmDialog from '../components/shared/ConfirmDialog'
import EmptyState from '../components/shared/EmptyState'

export default function InventoryPage() {
  const { items, loading, fetchInventory, createItem, updateItem, deleteItem, updateStock } = useInventory()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [stockModal, setStockModal] = useState(null)

  useEffect(() => { fetchInventory() }, [fetchInventory])

  const handleSubmit = async (data) => {
    if (editItem) {
      await updateItem(editItem.id, data)
    } else {
      await createItem(data)
    }
    setShowForm(false)
    setEditItem(null)
  }

  const handleDelete = async () => {
    await deleteItem(deleteId)
    setDeleteId(null)
  }

  const handleStockUpdate = async (action, quantity, note) => {
    await updateStock(stockModal.id, { action, quantity: parseFloat(quantity), note, updated_by: 'Admin' })
    setStockModal(null)
  }

  return (
    <div className="p-4 pb-20 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Inventory</h2>
        <button onClick={() => { setEditItem(null); setShowForm(true) }} className="flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Package} title="No inventory items" description="Add items to track stock" />
      ) : (
        <div className="space-y-2">
          {items.map(item => {
            const isLow = item.stock_qty <= item.min_threshold
            return (
              <div key={item.id} className={`flex items-center gap-3 p-3 bg-card border rounded-lg ${isLow ? 'border-destructive/50' : 'border-border'}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium">{item.name}</h3>
                    {isLow && <span className="text-xs text-destructive font-medium">Low!</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.stock_qty} {item.unit} (min: {item.min_threshold})
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setStockModal(item)} className="p-2 hover:bg-muted rounded-lg" title="Update stock">
                    <ArrowUpCircle className="w-4 h-4 text-green-600" />
                  </button>
                  <button onClick={() => { setEditItem(item); setShowForm(true) }} className="p-2 hover:bg-muted rounded-lg">
                    <Edit2 className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button onClick={() => setDeleteId(item.id)} className="p-2 hover:bg-muted rounded-lg">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showForm && <InventoryFormModal item={editItem} onSubmit={handleSubmit} onClose={() => { setShowForm(false); setEditItem(null) }} />}
      {stockModal && <StockUpdateModal item={stockModal} onSubmit={handleStockUpdate} onClose={() => setStockModal(null)} />}
      <ConfirmDialog open={!!deleteId} title="Delete Item" description="This will remove the inventory item." variant="destructive" confirmText="Delete" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  )
}

function InventoryFormModal({ item, onSubmit, onClose }) {
  const [form, setForm] = useState({ name: item?.name || '', unit: item?.unit || 'pcs', stock_qty: item?.stock_qty || 0, min_threshold: item?.min_threshold || 0 })
  const handleSubmit = (e) => { e.preventDefault(); onSubmit(form) }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl p-6 max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold mb-4">{item ? 'Edit' : 'Add'} Inventory Item</h3>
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
      </div>
    </div>
  )
}

function StockUpdateModal({ item, onSubmit, onClose }) {
  const [action, setAction] = useState('add')
  const [qty, setQty] = useState('')
  const [note, setNote] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl p-6 max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold mb-2">Update Stock: {item.name}</h3>
        <p className="text-sm text-muted-foreground mb-4">Current: {item.stock_qty} {item.unit}</p>
        <div className="space-y-3">
          <div className="flex gap-2">
            {['add', 'reduce', 'set'].map(a => (
              <button key={a} onClick={() => setAction(a)} className={`flex-1 py-2 rounded-lg text-sm capitalize border ${action === a ? 'border-primary bg-primary/10 text-primary' : 'border-border'}`}>{a}</button>
            ))}
          </div>
          <input type="number" step="0.01" placeholder="Quantity" value={qty} onChange={e => setQty(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background" />
          <input type="text" placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background" />
          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm hover:bg-muted">Cancel</button>
            <button onClick={() => onSubmit(action, qty, note)} disabled={!qty} className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50">Update</button>
          </div>
        </div>
      </div>
    </div>
  )
}
