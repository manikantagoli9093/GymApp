import { Download, FileUp, LockKeyhole, Plus, Save, Settings2, Shield, SlidersHorizontal, Trash2 } from 'lucide-react'
import { ChangeEvent, FormEvent, useRef, useState } from 'react'
import { Button, Card, Input, SectionTitle } from '../components/common/Ui'
import { allExercises, scheduleLabels } from '../data/programme'
import { downloadFile } from '../lib/storage'
import { useApp } from '../context/AppContext'
import type { Exercise, Store, WorkoutKind } from '../types'

const kinds: WorkoutKind[] = ['push', 'endurance', 'pull', 'stamina', 'legs', 'yoga', 'rest']
const days = [
  { name: 'Monday', index: 1 },
  { name: 'Tuesday', index: 2 },
  { name: 'Wednesday', index: 3 },
  { name: 'Thursday', index: 4 },
  { name: 'Friday', index: 5 },
  { name: 'Saturday', index: 6 },
  { name: 'Sunday', index: 0 },
]

export function Admin() {
  const { adminUnlocked } = useApp()
  return adminUnlocked ? <AdminDashboard/> : <AdminGate/>
}

function AdminGate() {
  const { verifyPasscode, setAdminUnlocked } = useApp()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => { event.preventDefault(); if (await verifyPasscode('admin', code)) setAdminUnlocked(true); else { setError('Incorrect admin passcode.'); setCode('') } }
  return <div className="stack"><section className="page-intro"><p className="eyebrow">RESTRICTED AREA</p><h1>Admin</h1><p>Manage the programme, security and your offline data.</p></section><Card className="admin-gate"><Shield className="accent-icon"/><h2>Admin passcode required</h2><form onSubmit={submit}><Input autoFocus type="password" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}/>{error && <p className="error">{error}</p>}<Button type="submit" className="full">Unlock admin</Button></form></Card></div>
}

function AdminDashboard() {
  const { store, updateSettings, updateExercise, setupPasscodes, importStore, lock } = useApp()
  const [tab, setTab] = useState<'programme' | 'exercises' | 'data' | 'security'>('programme')
  return <div className="stack admin"><section className="page-intro"><p className="eyebrow">ADMIN DASHBOARD</p><h1>Control room</h1><p>Changes affect future workouts only. Completed sessions retain their snapshots.</p></section><div className="admin-tabs">{(['programme', 'exercises', 'data', 'security'] as const).map((item) => <button key={item} onClick={() => setTab(item)} className={tab === item ? 'selected' : ''}>{item}</button>)}</div>{tab === 'programme' && <ProgrammeSettings/>}{tab === 'exercises' && <ExerciseManager/>}{tab === 'data' && <DataManager/>}{tab === 'security' && <SecurityManager/>}</div>
}

function ProgrammeSettings() {
  const { store, updateSettings } = useApp()
  const [cycleStart, setCycleStart] = useState(store.settings.cycleStart)
  const [manualWeek, setManualWeek] = useState(store.settings.manualWeek?.toString() ?? '')
  const [rest, setRest] = useState(store.settings.defaultRest.toString())
  const save = () => updateSettings({ cycleStart, manualWeek: manualWeek ? Math.max(1, Math.min(8, Number(manualWeek))) : null, defaultRest: Math.max(0, Number(rest)) })
  return <><SectionTitle title="Programme settings"/><Card className="form-card"><label>Cycle start date<Input type="date" value={cycleStart} onChange={(e) => setCycleStart(e.target.value)}/></label><label>Manual training week (1–8, optional)<Input inputMode="numeric" value={manualWeek} onChange={(e) => setManualWeek(e.target.value)}/></label><label>Default rest time (seconds)<Input inputMode="numeric" value={rest} onChange={(e) => setRest(e.target.value)}/></label><Button onClick={save}><Save size={16}/> Save programme settings</Button></Card><SectionTitle title="Weekly schedule"/><Card className="form-card">{days.map(({ name, index }) => <label className="schedule-control" key={name}><span>{name}</span><select className="select" value={store.settings.schedule[index]} onChange={(e) => updateSettings({ schedule: { ...store.settings.schedule, [index]: e.target.value as WorkoutKind } })}>{kinds.map((kind) => <option key={kind} value={kind}>{scheduleLabels[kind]}</option>)}</select></label>)}</Card></>
}

function ExerciseManager() {
  const { store, updateExercise, updateSettings } = useApp()
  const [query, setQuery] = useState('')
  const [newExercise, setNewExercise] = useState({ name: '', kind: 'push' as WorkoutKind, target: '8–12 reps', sets: '3' })
  const extras = Object.values(store.settings.routineExtras).flat()
  const all = [...allExercises, ...extras].filter((exercise) => exercise.name.toLowerCase().includes(query.toLowerCase()))
  const add = (event: FormEvent) => { event.preventDefault(); if (!newExercise.name.trim()) return; const item: Exercise = { id: `custom-${crypto.randomUUID()}`, name: newExercise.name.trim(), target: newExercise.target, sets: Number(newExercise.sets) || 3, rest: store.settings.defaultRest, type: 'strength' }; updateSettings({ routineExtras: { ...store.settings.routineExtras, [newExercise.kind]: [...(store.settings.routineExtras[newExercise.kind] ?? []), item] } }); setNewExercise({ name: '', kind: 'push', target: '8–12 reps', sets: '3' }) }
  const removeExtra = (id: string) => { const next = Object.fromEntries(Object.entries(store.settings.routineExtras).map(([kind, list]) => [kind, list?.filter((exercise) => exercise.id !== id)])) as typeof store.settings.routineExtras; updateSettings({ routineExtras: next }) }
  return <><SectionTitle title="Exercise library" action={<span className="count-badge">{all.length}</span>}/><Input placeholder="Search exercises" value={query} onChange={(e) => setQuery(e.target.value)}/><div className="admin-exercise-list">{all.map((exercise) => { const values = { ...exercise, ...store.settings.exerciseSettings[exercise.id] }; const isExtra = exercise.id.startsWith('custom-'); return <Card key={exercise.id} className="admin-exercise"><div className="exercise-admin-title"><h3>{values.name}</h3>{isExtra && <Button variant="danger" onClick={() => removeExtra(exercise.id)}><Trash2 size={14}/></Button>}</div><div className="exercise-fields"><label>Name<Input value={values.name ?? ''} onChange={(e) => updateExercise(exercise.id, { name: e.target.value })}/></label><label>Target<Input value={values.target ?? ''} onChange={(e) => updateExercise(exercise.id, { target: e.target.value })}/></label><label>Sets<Input inputMode="numeric" value={values.sets ?? ''} onChange={(e) => updateExercise(exercise.id, { sets: Number(e.target.value) || 0 })}/></label><label>Rest (s)<Input inputMode="numeric" value={values.rest ?? ''} onChange={(e) => updateExercise(exercise.id, { rest: Number(e.target.value) || 0 })}/></label></div><label className="enable-toggle"><input type="checkbox" checked={values.enabled !== false} onChange={(e) => updateExercise(exercise.id, { enabled: e.target.checked })}/> Enable in future workouts</label></Card> })}</div><SectionTitle title="Add an exercise"/><Card className="form-card"><form onSubmit={add}><label>Exercise name<Input value={newExercise.name} onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}/></label><label>Assign to workout<select className="select" value={newExercise.kind} onChange={(e) => setNewExercise({ ...newExercise, kind: e.target.value as WorkoutKind })}>{kinds.filter((kind) => kind !== 'rest').map((kind) => <option key={kind} value={kind}>{scheduleLabels[kind]}</option>)}</select></label><label>Target<Input value={newExercise.target} onChange={(e) => setNewExercise({ ...newExercise, target: e.target.value })}/></label><label>Default sets<Input inputMode="numeric" value={newExercise.sets} onChange={(e) => setNewExercise({ ...newExercise, sets: e.target.value })}/></label><Button type="submit"><Plus size={16}/> Add exercise</Button></form></Card></>
}

function DataManager() {
  const { store, importStore } = useApp()
  const file = useRef<HTMLInputElement>(null)
  const exportJson = () => downloadFile(`pulse-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ settings: store.settings, sessions: store.sessions }, null, 2), 'application/json')
  const exportCsv = () => { const header = ['date', 'workout', 'programme', 'duration_minutes', 'total_volume_kg', 'distance_km']; const rows = store.sessions.map((session) => [session.date, session.name, session.variation ?? '', Math.round(session.durationSeconds / 60), session.activities.flatMap((item) => item.sets).filter((set) => set.complete).reduce((sum, set) => sum + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0), session.running?.distance ?? '']); downloadFile('pulse-workout-history.csv', [header, ...rows].map((row) => row.join(',')).join('\n'), 'text/csv') }
  const restore = (event: ChangeEvent<HTMLInputElement>) => { const selected = event.target.files?.[0]; if (!selected) return; const reader = new FileReader(); reader.onload = () => { try { const imported = JSON.parse(String(reader.result)) as Store; if (!Array.isArray(imported.sessions) || !imported.settings) throw new Error(); if (window.confirm('Replace local workout data with this backup?')) importStore(imported) } catch { window.alert('That backup file is not valid.') } }; reader.readAsText(selected); event.target.value = '' }
  return <><SectionTitle title="Your data"/><Card className="data-card"><Download className="accent-icon"/><h3>Export workout history</h3><p>Download a spreadsheet-friendly copy of your completed sessions.</p><Button onClick={exportCsv}>Export CSV</Button></Card><Card className="data-card"><Settings2 className="accent-icon"/><h3>Back up your tracker</h3><p>Create a JSON backup with your programme settings and full workout history.</p><Button onClick={exportJson}>Export JSON backup</Button></Card><Card className="data-card"><FileUp className="accent-icon"/><h3>Restore a backup</h3><p>Restore settings and history from a Pulse JSON backup. This replaces the current local records.</p><input ref={file} type="file" accept="application/json" hidden onChange={restore}/><Button variant="secondary" onClick={() => file.current?.click()}>Choose backup file</Button></Card></>
}

function SecurityManager() {
  const { setupPasscodes, lock } = useApp()
  const [codes, setCodes] = useState({ passcode1: '', passcode2: '', admin: '' })
  const [message, setMessage] = useState('')
  const submit = async (event: FormEvent) => { event.preventDefault(); if (Object.values(codes).some((code) => !/^\d{4,12}$/.test(code))) return setMessage('Each passcode must contain 4–12 digits.'); if (new Set(Object.values(codes)).size !== 3) return setMessage('Use three different passcodes.'); await setupPasscodes(codes); setCodes({ passcode1: '', passcode2: '', admin: '' }); setMessage('Passcodes updated securely.') }
  return <><SectionTitle title="Security"/><Card className="form-card"><LockKeyhole className="accent-icon"/><h3>Replace passcodes</h3><p className="muted">Choose all three values together. Password values are stored only as hashes.</p><form onSubmit={submit}><label>New passcode 1<Input type="password" inputMode="numeric" value={codes.passcode1} onChange={(e) => setCodes({ ...codes, passcode1: e.target.value.replace(/\D/g, '') })}/></label><label>New passcode 2<Input type="password" inputMode="numeric" value={codes.passcode2} onChange={(e) => setCodes({ ...codes, passcode2: e.target.value.replace(/\D/g, '') })}/></label><label>New admin passcode<Input type="password" inputMode="numeric" value={codes.admin} onChange={(e) => setCodes({ ...codes, admin: e.target.value.replace(/\D/g, '') })}/></label>{message && <p className="success">{message}</p>}<Button type="submit">Save passcodes</Button></form></Card><Card className="data-card"><h3>Lock Pulse</h3><p>End this device session and require both passcodes to continue.</p><Button variant="danger" onClick={lock}>Lock application</Button></Card></>
}
