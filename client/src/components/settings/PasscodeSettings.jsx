import { useState, useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { api } from '../../lib/api'

export default function PasscodeSettings() {
  const { user } = useContext(AuthContext)
  const [newPasscode, setNewPasscode] = useState('')
  const [message, setMessage] = useState('')

  const handleUpdate = async () => {
    if (newPasscode.length < 4) {
      setMessage('Passcode must be at least 4 digits')
      return
    }
    try {
      await api.put(`/api/staff/${user.id}`, { name: user.name, role: user.role, passcode: newPasscode })
      setMessage('Passcode updated!')
      setNewPasscode('')
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium">Change Your Passcode</h4>
      <input type="text" value={newPasscode} onChange={e => setNewPasscode(e.target.value)} maxLength={6} placeholder="New passcode" className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background font-mono" />
      {message && <p className="text-xs text-muted-foreground">{message}</p>}
      <button onClick={handleUpdate} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Update Passcode</button>
    </div>
  )
}
