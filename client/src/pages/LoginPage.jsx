import { useState, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { SettingsContext } from '../context/SettingsContext'
import { useNavigate } from 'react-router-dom'
import { Lock, Delete } from 'lucide-react'

export default function LoginPage() {
  const { login } = useContext(AuthContext)
  const { getSetting } = useContext(SettingsContext)
  const navigate = useNavigate()
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleDigit = (digit) => {
    if (passcode.length < 6) {
      setPasscode(prev => prev + digit)
      setError('')
    }
  }

  const handleDelete = () => {
    setPasscode(prev => prev.slice(0, -1))
    setError('')
  }

  const handleSubmit = async () => {
    if (passcode.length < 4 || loading) return
    setLoading(true)
    try {
      const user = await login(passcode)
      navigate(user.role === 'admin' ? '/dashboard' : '/pos')
    } catch (err) {
      setError('Invalid passcode')
      setPasscode('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-xs space-y-8">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="text-xl font-bold text-primary-foreground">
              {getSetting('business_initial', 'F')}
            </span>
          </div>
          <h1 className="text-xl font-bold text-foreground">{getSetting('business_name', 'FlowPOS')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{getSetting('tagline', 'Enter your passcode')}</p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-center gap-2">
            {[0, 1, 2, 3, 4, 5].map(i => (
              <div key={i} className={`w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                i < passcode.length ? 'bg-primary border-primary' : 'border-border'
              }`} />
            ))}
          </div>

          <p className="text-center text-xs text-muted-foreground">Enter 4-6 digit passcode</p>
          {error && <p className="text-center text-sm text-destructive">{error}</p>}

          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => (
              <button
                key={digit}
                onClick={() => handleDigit(String(digit))}
                className="h-14 rounded-lg bg-card border border-border text-lg font-medium hover:bg-muted transition-colors"
              >
                {digit}
              </button>
            ))}
            <button
              onClick={handleSubmit}
              disabled={passcode.length < 4 || loading}
              className="h-14 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-40 transition-colors"
            >
              {loading ? '...' : 'Go'}
            </button>
            <button
              onClick={() => handleDigit('0')}
              className="h-14 rounded-lg bg-card border border-border text-lg font-medium hover:bg-muted transition-colors"
            >
              0
            </button>
            <button
              onClick={handleDelete}
              className="h-14 rounded-lg bg-card border border-border flex items-center justify-center hover:bg-muted transition-colors"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
