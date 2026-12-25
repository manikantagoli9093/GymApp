import { ChevronDown, Clock3, Dumbbell, Route, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Empty, SectionTitle } from '../components/common/Ui'
import { durationLabel } from '../lib/date'
import { useApp } from '../context/AppContext'
import type { WorkoutSession } from '../types'

export function History() {
  const { store, deleteSession } = useApp()
  const [open, setOpen] = useState<string | null>(null)
  return <div className="stack"><section className="page-intro"><p className="eyebrow">YOUR ARCHIVE</p><h1>History</h1><p>Every completed effort, preserved.</p></section><SectionTitle title={`${store.sessions.length} completed sessions`}/>{store.sessions.length === 0 ? <Empty title="Your history starts here" text="Complete a workout and its sets, duration, and metrics will be saved here."/> : <div className="history-list">{store.sessions.map((session) => <SessionCard key={session.id} session={session} open={open === session.id} onToggle={() => setOpen(open === session.id ? null : session.id)} onDelete={() => { if (window.confirm('Delete this workout session? This cannot be undone.')) deleteSession(session.id) }}/>)}</div>}</div>
}

function SessionCard({ session, open, onToggle, onDelete }: { session: WorkoutSession; open: boolean; onToggle: () => void; onDelete: () => void }) {
  const volume = session.activities.flatMap((activity) => activity.sets).filter((set) => set.complete).reduce((sum, set) => sum + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0)
  return <Card className="history-card"><button className="history-summary" onClick={onToggle}><span className="history-icon">{session.running ? <Route size={19}/> : <Dumbbell size={19}/>}</span><div><h3>{session.name} {session.variation && <em>Week {session.variation}</em>}</h3><p>{new Date(`${session.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · {durationLabel(session.durationSeconds)}</p></div><ChevronDown className={open ? 'flip' : ''}/></button>{open && <div className="history-detail">{session.running && <div className="history-metrics"><span><b>{session.running.distance || '—'}</b> km</span><span><b>{session.running.duration || '—'}</b> min</span><span><b>{session.running.heartRate || '—'}</b> bpm</span></div>}{volume > 0 && <p className="volume">{Math.round(volume)} kg total volume</p>}{session.activities.filter((activity) => activity.sets.some((set) => set.complete)).map((activity) => <p className="logged-set" key={activity.exerciseId}><b>{activity.exerciseName}</b> {activity.sets.filter((set) => set.complete).map((set) => `${set.weight} kg × ${set.reps}`).join(' · ')}</p>)}<Button variant="danger" onClick={onDelete}><Trash2 size={15}/> Delete session</Button></div>}</Card>
}
