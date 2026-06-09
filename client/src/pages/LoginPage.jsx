import { useState, useContext, useEffect } from 'react'
import { AuthContext } from '../context/AuthContext'
import { SettingsContext } from '../context/SettingsContext'
import { useNavigate } from 'react-router-dom'
import { Delete, User, Crown } from 'lucide-react'

export default function LoginPage() {
  const { login } = useContext(AuthContext)
  const { getSetting } = useContext(SettingsContext)
  const navigate = useNavigate()
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState(null)

  const handleDigit = (digit) => {
    if (passcode.length < 6 || loading) return
    setPasscode(prev => prev + digit)
    setError(false)
  }

  const handleDelete = () => {
    setPasscode(prev => prev.slice(0, -1))
    setError(false)
  }

  const handleSubmit = async (code) => {
    if (code.length < 4 || loading) return
    setLoading(true)
    try {
      const user = await login(code)
      navigate(user.role === 'admin' ? '/dashboard' : '/pos')
    } catch (err) {
      setError(true)
      setTimeout(() => {
        setPasscode('')
        setError(false)
      }, 1000)
    } finally {
      setLoading(false)
    }
  }

  // Auto-submit on 4th digit
  useEffect(() => {
    if (passcode.length === 4 && !loading && !error) {
      handleSubmit(passcode)
    }
  }, [passcode])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-xs space-y-6">
        {/* Logo / Initial */}
        <div className="text-center">
          {getSetting('logo_url') ? (
            <img src={getSetting('logo_url')} alt="Logo" className="w-20 h-20 rounded-full mx-auto mb-3 object-cover" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mx-auto mb-3">
              <span className="text-[2.5rem] font-bold text-primary-foreground leading-none">
                {getSetting('business_initial', 'F')}
              </span>
            </div>
          )}
          <h1 className="text-xl font-bold text-foreground">{getSetting('business_name', 'FlowPOS')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{getSetting('tagline', 'Enter your passcode')}</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setRole('staff')}
            className={`flex flex-col items-center gap-1.5 p-4 rounded-lg border-2 transition-all ${
              role === 'staff' ? 'border-primary shadow-md bg-primary/5' : 'border-border hover:border-primary/30'
            }`}
          >
            <User className="w-6 h-6" />
            <span className="text-sm font-medium">Staff</span>
          </button>
          <button
            onClick={() => setRole('admin')}
            className={`flex flex-col items-center gap-1.5 p-4 rounded-lg border-2 transition-all ${
              role === 'admin' ? 'border-primary shadow-md bg-primary/5' : 'border-border hover:border-primary/30'
            }`}
          >
            <Crown className="w-6 h-6" />
            <span className="text-sm font-medium">Admin</span>
          </button>
        </div>

        {/* PIN Display */}
        <div className="flex justify-center gap-3">
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                error
                  ? 'border-destructive bg-destructive animate-shake'
                  : i < passcode.length
                    ? 'bg-primary border-primary'
                    : 'border-border'
              }`}
            />
          ))}
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => (
            <button
              key={digit}
              onClick={() => handleDigit(String(digit))}
              className="h-14 min-h-[44px] rounded-lg bg-card border border-border text-lg font-medium hover:bg-muted active:scale-[0.98] transition-all"
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleDigit('0')}
            className="h-14 min-h-[44px] rounded-lg bg-card border border-border text-lg font-medium hover:bg-muted active:scale-[0.98] transition-all"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="h-14 min-h-[44px] rounded-lg bg-card border border-border flex items-center justify-center hover:bg-destructive/10 active:scale-[0.98] transition-all"
          >
            <Delete className="w-5 h-5 text-destructive" />
          </button>
        </div>

        {loading && (
          <div className="flex justify-center">
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
    </div>
  )
}
