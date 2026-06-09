import { useEffect, useState, useCallback } from 'react'
import { api } from '../lib/api'
import { formatCurrency } from '../lib/utils'
import { DollarSign, ShoppingBag, AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react'
import LoadingSkeleton from '../components/shared/LoadingSkeleton'

export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [topItems, setTopItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const loadData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true)
    setError(null)
    try {
      const [sum, top] = await Promise.all([
        api.get('/api/dashboard/summary'),
        api.get('/api/dashboard/top-items'),
      ])
      setSummary(sum)
      setTopItems(top)
    } catch (err) {
      console.error('Dashboard load error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  // Refresh every time the page is visited
  useEffect(() => {
    loadData()
  }, [loadData])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => loadData(), 30000)
    return () => clearInterval(interval)
  }, [loadData])

  if (loading) return <div className="p-4"><LoadingSkeleton count={4} /></div>

  return (
    <div className="p-4 space-y-4 pb-20">
      <h2 className="text-lg font-semibold">Dashboard</h2>

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Auto-refreshes every 30s</p>
        <button onClick={() => loadData(true)} disabled={refreshing} className="flex items-center gap-1 text-xs text-primary hover:underline disabled:opacity-50">
          <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-sm text-destructive">
          Failed to load: {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={DollarSign} label="Today's Sales" value={formatCurrency(summary?.today_sales || 0)} color="text-green-600" />
        <StatCard icon={ShoppingBag} label="Today's Orders" value={summary?.today_orders || 0} color="text-blue-600" />
        <StatCard icon={TrendingUp} label="Total Revenue" value={formatCurrency(summary?.total_revenue || 0)} color="text-purple-600" />
        <StatCard icon={AlertTriangle} label="Low Stock" value={summary?.low_stock_count || 0} color="text-orange-600" />
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        <h3 className="text-sm font-semibold mb-3">Top Selling Items</h3>
        {topItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders yet</p>
        ) : (
          <div className="space-y-2">
            {topItems.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-medium">{i + 1}</span>
                  <span>{item.menu_item_name}</span>
                </div>
                <div className="text-right">
                  <span className="text-muted-foreground text-xs">{item.total_qty} sold</span>
                  <span className="ml-2 font-medium">{formatCurrency(item.total_revenue)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className="text-lg font-bold">{value}</p>
    </div>
  )
}
