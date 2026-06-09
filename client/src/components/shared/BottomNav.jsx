import { NavLink } from 'react-router-dom'
import { useContext, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { ShoppingCart, ClipboardList, Bell, Lock, LayoutDashboard, Menu, User } from 'lucide-react'
import { cn } from '../../lib/utils'

const staffNav = [
  { to: '/pos', icon: ShoppingCart, label: 'Order' },
  { to: '/orders', icon: ClipboardList, label: 'Today' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/lock', icon: Lock, label: 'Lock' },
]

const adminNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/pos', icon: ShoppingCart, label: 'Order' },
  { to: '/manage', icon: Menu, label: 'Manage' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/profile', icon: User, label: 'Profile' },
]

export default function BottomNav() {
  const { user, logout, isAdmin } = useContext(AuthContext)
  const [showManage, setShowManage] = useState(false)

  const items = isAdmin ? adminNav : staffNav

  const handleNavClick = (to) => {
    if (to === '/lock') {
      logout()
      return
    }
    if (to === '/manage') {
      setShowManage(true)
      return
    }
    if (to === '/profile') {
      // Could open profile sheet
      return
    }
    setShowManage(false)
  }

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border safe-area-bottom">
        <div className="flex items-center justify-around px-1 py-1.5">
          {items.map(({ to, icon: Icon, label }) => {
            if (to === '/lock') {
              return (
                <button
                  key={to}
                  onClick={() => logout()}
                  className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground min-h-[44px] min-w-[44px] justify-center"
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px]">{label}</span>
                </button>
              )
            }
            if (to === '/manage') {
              return (
                <button
                  key={to}
                  onClick={() => setShowManage(!showManage)}
                  className={cn(
                    "flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-xs min-h-[44px] min-w-[44px] justify-center",
                    showManage ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px]">{label}</span>
                </button>
              )
            }
            if (to === '/profile') {
              return (
                <button
                  key={to}
                  onClick={() => {}}
                  className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground min-h-[44px] min-w-[44px] justify-center"
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px]">{label}</span>
                </button>
              )
            }
            return (
              <NavLink
                key={to}
                to={to}
                onClick={() => setShowManage(false)}
                className={({ isActive }) => cn(
                  "flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-xs min-h-[44px] min-w-[44px] justify-center transition-colors",
                  isActive
                    ? 'text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {({ isActive }) => (
                  <>
                    <Icon className="w-5 h-5" />
                    <span className="text-[10px]">{label}</span>
                    {isActive && <div className="w-1 h-1 rounded-full bg-accent" />}
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
      </nav>

      {/* Manage Sheet */}
      {showManage && (
        <ManageSheet onClose={() => setShowManage(false)} />
      )}
    </>
  )
}

function ManageSheet({ onClose }) {
  const links = [
    { to: '/menu', label: 'Menu', icon: '🍽️' },
    { to: '/inventory', label: 'Inventory', icon: '📦' },
    { to: '/orders', label: 'Orders', icon: '📋' },
    { to: '/staff', label: 'Staff', icon: '👥' },
    { to: '/settings', label: 'Settings', icon: '⚙️' },
  ]

  return (
    <div className="fixed inset-0 z-30" onClick={onClose}>
      <div className="absolute bottom-16 left-0 right-0 bg-card border-t border-border rounded-t-xl shadow-lg p-4 animate-slide-up" onClick={e => e.stopPropagation()}>
        <div className="w-10 h-1 bg-border rounded-full mx-auto mb-4" />
        <div className="grid grid-cols-3 gap-3">
          {links.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 p-3 rounded-lg hover:bg-muted min-h-[44px] transition-colors"
            >
              <span className="text-2xl">{icon}</span>
              <span className="text-xs font-medium">{label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  )
}
