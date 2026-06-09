import { formatCurrency } from '../../lib/utils'

export default function TopItems({ items }) {
  if (!items || items.length === 0) return <p className="text-sm text-muted-foreground">No data yet</p>

  return (
    <div className="space-y-2">
      {items.slice(0, 5).map((item, i) => (
        <div key={i} className="flex items-center justify-between text-sm">
          <span>{i + 1}. {item.menu_item_name}</span>
          <span className="font-medium">{item.total_qty} sold</span>
        </div>
      ))}
    </div>
  )
}
