import { formatCurrency } from '../../lib/utils'

export default function StatCards({ summary }) {
  const cards = [
    { label: "Today's Sales", value: formatCurrency(summary?.today_sales || 0) },
    { label: "Today's Orders", value: summary?.today_orders || 0 },
    { label: "Total Revenue", value: formatCurrency(summary?.total_revenue || 0) },
    { label: "Low Stock", value: summary?.low_stock_count || 0 },
  ]

  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map(card => (
        <div key={card.label} className="bg-card border border-border rounded-lg p-3">
          <p className="text-xs text-muted-foreground">{card.label}</p>
          <p className="text-lg font-bold mt-1">{card.value}</p>
        </div>
      ))}
    </div>
  )
}
