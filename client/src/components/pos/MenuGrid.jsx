import MenuItemCard from './MenuItemCard'
import EmptyState from '../shared/EmptyState'
import { UtensilsCrossed } from 'lucide-react'

export default function MenuGrid({ items, onAddToCart }) {
  if (items.length === 0) {
    return <EmptyState icon={UtensilsCrossed} title="No items found" description="Try a different category" />
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-3">
      {items.map(item => (
        <MenuItemCard key={item.id} item={item} onAdd={onAddToCart} />
      ))}
    </div>
  )
}
