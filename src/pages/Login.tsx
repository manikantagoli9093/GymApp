import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Input } from '../components/common/Ui'
import { useApp } from '../context/AppContext'

export function Setup() {
  const { setupPasscodes } = useApp()
  const [values, setValues] = useState({ passcode: '', admin: '' })
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (Object.values(values).some((value) => !/^\d{4,12}$/.test(value))) return setError('Use 4–12 digits for each passcode.')
    if (values.passcode === values.admin) return setError('Choose different app and admin passcodes.')
    await setupPasscodes(values)
  }
  return <main className="auth-page"><div className="auth-brand"><span>⌁</span><h1>Pulse</h1><p>Set up your private training space.</p></div><Card className="auth-card"><ShieldCheck className="accent-icon"/><h2>Secure your tracker</h2><p>Create one passcode to unlock Pulse, plus a separate admin passcode.</p><form onSubmit={submit}><label>App passcode<Input inputMode="numeric" type="password" value={values.passcode} onChange={(e) => setValues({ ...values, passcode: e.target.value.replace(/\D/g, '') })} /></label><label>Admin passcode<Input inputMode="numeric" type="password" value={values.admin} onChange={(e) => setValues({ ...values, admin: e.target.value.replace(/\D/g, '') })} /></label>{error && <p className="error">{error}</p>}<Button type="submit" className="full">Save secure passcodes</Button></form></Card><p className="auth-note">For production, configure Supabase to keep passcode hashes on the server. This offline-first starter keeps only hashes in this browser.</p></main>
}

export function Login() {
  const { verifyPasscode, unlock } = useApp()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (lockedUntil && Date.now() < lockedUntil) return
    const valid = await verifyPasscode('passcode', code)
    setCode('')
    if (!valid) {
      const next = attempts + 1
      setAttempts(next)
      if (next >= 5) { setLockedUntil(Date.now() + 30_000); setAttempts(0); setError('Too many attempts. Try again in 30 seconds.') } else setError(`Incorrect passcode. ${5 - next} attempts remaining.`)
      return
    }
    setError('')
    setAttempts(0)
    unlock()
    navigate('/')
  }
  const remaining = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000)) : 0
  return <main className="auth-page"><div className="auth-brand"><span>⌁</span><h1>Pulse</h1><p>Your training, beautifully focused.</p></div><Card className="auth-card"><LockKeyhole className="accent-icon"/><p className="eyebrow">SECURITY CHECK</p><h2>Enter your passcode</h2><form onSubmit={submit}><Input autoFocus aria-label="Passcode" inputMode="numeric" autoComplete="current-password" type="password" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} disabled={remaining > 0} /><p className={error ? 'error' : 'muted'}>{remaining ? `Locked for ${remaining}s` : error || 'Enter your passcode to continue.'}</p><Button type="submit" className="full" disabled={remaining > 0 || !code}>Continue</Button></form></Card></main>
}
