import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Input } from '../components/common/Ui'
import { useApp } from '../context/AppContext'

export function Setup() {
  const { setupPasscodes } = useApp()
  const [values, setValues] = useState({ passcode1: '', passcode2: '', admin: '' })
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (Object.values(values).some((value) => !/^\d{4,12}$/.test(value))) return setError('Use 4–12 digits for every passcode.')
    if (new Set(Object.values(values)).size !== 3) return setError('Use three different passcodes.')
    await setupPasscodes(values)
  }
  return <main className="auth-page"><div className="auth-brand"><span>⌁</span><h1>Pulse</h1><p>Set up your private training space.</p></div><Card className="auth-card"><ShieldCheck className="accent-icon"/><h2>Secure your tracker</h2><p>Create the two passcodes you’ll enter to unlock Pulse, plus the separate admin passcode.</p><form onSubmit={submit}><label>Passcode 1<Input inputMode="numeric" type="password" value={values.passcode1} onChange={(e) => setValues({ ...values, passcode1: e.target.value.replace(/\D/g, '') })} /></label><label>Passcode 2<Input inputMode="numeric" type="password" value={values.passcode2} onChange={(e) => setValues({ ...values, passcode2: e.target.value.replace(/\D/g, '') })} /></label><label>Admin passcode<Input inputMode="numeric" type="password" value={values.admin} onChange={(e) => setValues({ ...values, admin: e.target.value.replace(/\D/g, '') })} /></label>{error && <p className="error">{error}</p>}<Button type="submit" className="full">Save secure passcodes</Button></form></Card><p className="auth-note">For production, configure Supabase to keep passcode hashes on the server. This offline-first starter keeps only hashes in this browser.</p></main>
}

export function Login() {
  const { verifyPasscode, unlock } = useApp()
  const navigate = useNavigate()
  const [stage, setStage] = useState<'passcode1' | 'passcode2'>('passcode1')
  const [code, setCode] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (lockedUntil && Date.now() < lockedUntil) return
    const valid = await verifyPasscode(stage, code)
    setCode('')
    if (!valid) {
      const next = attempts + 1
      setAttempts(next)
      if (next >= 5) { setLockedUntil(Date.now() + 30_000); setAttempts(0); setError('Too many attempts. Try again in 30 seconds.') } else setError(`Incorrect passcode. ${5 - next} attempts remaining.`)
      return
    }
    setError('')
    setAttempts(0)
    if (stage === 'passcode1') setStage('passcode2')
    else { unlock(); navigate('/') }
  }
  const remaining = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000)) : 0
  return <main className="auth-page"><div className="auth-brand"><span>⌁</span><h1>Pulse</h1><p>Your training, beautifully focused.</p></div><Card className="auth-card"><LockKeyhole className="accent-icon"/><p className="eyebrow">SECURITY CHECK {stage === 'passcode2' ? '2 OF 2' : '1 OF 2'}</p><h2>{stage === 'passcode1' ? 'Enter passcode 1' : 'Enter passcode 2'}</h2><form onSubmit={submit}><Input autoFocus aria-label="Passcode" inputMode="numeric" autoComplete="current-password" type="password" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} disabled={remaining > 0} /><p className={error ? 'error' : 'muted'}>{remaining ? `Locked for ${remaining}s` : error || 'Enter your private passcode to continue.'}</p><Button type="submit" className="full" disabled={remaining > 0 || !code}>Continue</Button></form></Card></main>
}
