import { useEffect, useState } from 'react'
import { useMenu } from '../hooks/useMenu'
import { useSettings } from '../hooks/useSettings'
import { formatCurrency } from '../lib/utils'
import { Plus, Edit2, Trash2, Search } from 'lucide-react'
import ConfirmDialog from '../components/shared/ConfirmDialog'
import EmptyState from '../components/shared/EmptyState'

export default function MenuPage() {
  const { menuItems, loading, fetchMenu, createMenuItem, updateMenuItem, deleteMenuItem } = useMenu()
  const { getCategories } = useSettings()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('All')

  useEffect(() => { fetchMenu() }, [fetchMenu])

  const categories = getCategories()
  const filtered = menuItems.filter(i => {
    if (filterCat !== 'All' && i.category !== filterCat) return false
    if (search && !i.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const handleSubmit = async (data) => {
    if (editItem) {
      await updateMenuItem(editItem.id, data)
    } else {
      await createMenuItem(data)
    }
    setShowForm(false)
    setEditItem(null)
  }

  const handleDelete = async () => {
    await deleteMenuItem(deleteId)
    setDeleteId(null)
  }

  return (
    <div className="p-4 pb-20 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Menu Items</h2>
        <button onClick={() => { setEditItem(null); setShowForm(true) }} className="flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-background"
          />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="px-3 py-2 text-sm border border-border rounded-lg bg-background">
          <option value="All">All</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No menu items" description="Add your first menu item" />
      ) : (
        <div className="space-y-2">
          {filtered.map(item => (
            <div key={item.id} className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
              {item.image && <img src={item.image} alt="" className="w-12 h-12 rounded-md object-cover" />}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium truncate">{item.name}</h3>
                  {!item.is_available && <span className="text-xs text-destructive">(Unavailable)</span>}
                </div>
                <p className="text-xs text-muted-foreground">{item.category} · {formatCurrency(item.price)}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditItem(item); setShowForm(true) }} className="p-2 hover:bg-muted rounded-lg">
                  <Edit2 className="w-4 h-4 text-muted-foreground" />
                </button>
                <button onClick={() => setDeleteId(item.id)} className="p-2 hover:bg-muted rounded-lg">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <MenuItemFormModal
          item={editItem}
          categories={categories}
          onSubmit={handleSubmit}
          onClose={() => { setShowForm(false); setEditItem(null) }}
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Menu Item"
        description="Are you sure? This cannot be undone."
        variant="destructive"
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

function MenuItemFormModal({ item, categories, onSubmit, onClose }) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-xl p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold text-lg mb-4">{item ? 'Edit' : 'Add'} Menu Item</h3>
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
            <input type="checkbox" id="available" checked={!!form.is_available} onChange={e => setForm({ ...form, is_available: e.target.checked ? 1 : 0 })} className="rounded" />
            <label htmlFor="available" className="text-sm">Available for sale</label>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 border border-border rounded-lg text-sm hover:bg-muted">Cancel</button>
            <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90">{item ? 'Update' : 'Add'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
