import { useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { SettingsContext } from '../../context/SettingsContext'
import { LogOut, User } from 'lucide-react'

export default function AppHeader() {
  const { user, logout } = useContext(AuthContext)
  const { getSetting } = useContext(SettingsContext)

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-primary text-primary-foreground shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-accent-foreground">
          {getSetting('business_initial', 'F')}
        </div>
        <div>
          <h1 className="text-sm font-semibold leading-none">{getSetting('business_name', 'FlowPOS')}</h1>
          <p className="text-xs opacity-70">{getSetting('tagline', '')}</p>
        </div>
      </div>
      {user && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <User className="w-3.5 h-3.5" />
            <span>{user.name}</span>
          </div>
          <button onClick={logout} className="p-1.5 rounded hover:bg-white/10 transition-colors" aria-label="Logout">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </header>
  )
}
