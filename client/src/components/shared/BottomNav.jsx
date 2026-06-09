import { NavLink } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { ShoppingCart, LayoutDashboard, UtensilsCrossed, Package, Receipt, Users, Settings } from 'lucide-react'
import { cn } from '../../lib/utils'

const navItems = [
  { to: '/pos', icon: ShoppingCart, label: 'POS', roles: ['admin', 'staff'] },
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin'] },
  { to: '/menu', icon: UtensilsCrossed, label: 'Menu', roles: ['admin'] },
  { to: '/inventory', icon: Package, label: 'Inventory', roles: ['admin'] },
  { to: '/orders', icon: Receipt, label: 'Orders', roles: ['admin', 'staff'] },
  { to: '/staff', icon: Users, label: 'Staff', roles: ['admin'] },
  { to: '/settings', icon: Settings, label: 'Settings', roles: ['admin'] },
]

export default function BottomNav() {
  const { user } = useContext(AuthContext)

  const visibleItems = navItems.filter(item => item.roles.includes(user?.role))

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border shadow-lg">
      <div className="flex items-center justify-around px-1 py-1">
        {visibleItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cn(
              'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-xs transition-colors min-w-0',
              isActive
                ? 'text-primary bg-primary/10 font-medium'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="w-5 h-5" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
