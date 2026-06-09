import { formatCurrency } from '../../lib/utils'

export default function SalesBreakdown({ data, title }) {
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground">No data</p>

  return (
    <div className="space-y-2">
      {data.map((item, i) => (
        <div key={i} className="flex items-center justify-between text-sm">
          <span className="capitalize">{item.payment_method || item.order_type}</span>
          <span className="font-medium">{formatCurrency(item.total)} ({item.count})</span>
        </div>
      ))}
    </div>
  )
}
