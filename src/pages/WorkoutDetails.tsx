import { Check, ChevronDown, ChevronUp, Minus, Play, Plus, RotateCcw, TimerReset, Trophy } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Input } from '../components/common/Ui'
import { getTemplate } from '../data/programme'
import { currentVariation, durationLabel } from '../lib/date'
import { useApp } from '../context/AppContext'
import type { ActivityEntry, Exercise, RunningMetrics, SetEntry, WorkoutKind, WorkoutTemplate } from '../types'

const setBlank = (): SetEntry => ({ id: crypto.randomUUID(), weight: '', reps: '', complete: false })

function workoutWithSettings(template: WorkoutTemplate, settings: ReturnType<typeof useApp>['store']['settings']) {
  return { ...template, sections: Object.fromEntries(Object.entries(template.sections).map(([section, exercises]) => [section, [...exercises, ...(section === 'main' ? settings.routineExtras[template.kind] ?? [] : [])].filter((exercise) => settings.exerciseSettings[exercise.id]?.enabled !== false).map((exercise) => ({ ...exercise, ...settings.exerciseSettings[exercise.id] }))])) as WorkoutTemplate['sections'] }
}

function initialActivities(template: WorkoutTemplate): ActivityEntry[] {
  return Object.values(template.sections).flat().map((exercise) => ({ exerciseId: exercise.id, exerciseName: exercise.name, type: exercise.type === 'strength' ? 'strength' : 'checklist', completed: false, sets: exercise.type === 'strength' ? Array.from({ length: exercise.sets ?? 3 }, setBlank) : [] }))
}

export function WorkoutDetails() {
  const { kind: routeKind } = useParams()
  const navigate = useNavigate()
  const { store, completeSession } = useApp()
  const kind = (routeKind || 'push') as WorkoutKind
  const variation = currentVariation(store.settings)
  const rawTemplate = getTemplate(kind, variation ?? 'A')
  const template = useMemo(() => workoutWithSettings(rawTemplate, store.settings), [rawTemplate, store.settings])
  const [startedAt] = useState(() => new Date().toISOString())
  const [activities, setActivities] = useState<ActivityEntry[]>(() => initialActivities(template))
  const [running, setRunning] = useState<RunningMetrics>({ distance: '', duration: '', heartRate: '' })
  const [finished, setFinished] = useState(false)
  const previous = store.sessions.find((session) => session.kind === kind && session.variation === rawTemplate.variation)
  useEffect(() => setActivities(initialActivities(template)), [kind, rawTemplate.variation])
  if (kind === 'rest') return <div className="stack"><section className="page-intro"><p className="eyebrow">SUNDAY</p><h1>Rest Day</h1><p>There’s no plan to chase today. Recovery belongs in the programme.</p></section><Card className="rest-card"><h2>Reset your system.</h2><p>Try a gentle walk, 10 minutes of mobility, or simply prioritize sleep and protein.</p><Link to="/"><Button>Back home</Button></Link></Card></div>

  const updateActivity = (exerciseId: string, change: (activity: ActivityEntry) => ActivityEntry) => setActivities((current) => current.map((activity) => activity.exerciseId === exerciseId ? change(activity) : activity))
  const finish = () => { completeSession({ kind, variation: rawTemplate.variation, startedAt, activities, running: kind === 'endurance' || kind === 'stamina' ? running : undefined }); setFinished(true) }
  const completed = activities.filter((activity) => activity.completed || activity.sets.some((set) => set.complete)).length
  const volume = activities.reduce((sum, activity) => sum + activity.sets.filter((set) => set.complete).reduce((inner, set) => inner + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0), 0)

  if (finished) return <Completion summary={{ completed, activities: activities.length, sets: activities.reduce((sum, item) => sum + item.sets.filter((set) => set.complete).length, 0), volume, previous, name: template.name, kind }} onDone={() => navigate('/history')} />
  return <div className="stack workout-detail"><Link to="/workouts" className="back-link">‹ All workouts</Link><section className="workout-header"><p className="eyebrow">{rawTemplate.variation ? `PROGRAMME ${rawTemplate.variation}` : 'TRAINING SESSION'}</p><h1>{template.name}</h1><p>{template.description} · ~{template.estimatedMinutes} min</p></section>{template.reminder && <div className="reminder">{template.reminder}</div>}
    {(kind === 'endurance' || kind === 'stamina') && <RunningPanel kind={kind} value={running} onChange={setRunning}/>} {kind === 'yoga' && <YogaRounds />}
    {(['warmup', 'main', 'cooldown'] as const).map((section) => <WorkoutSection key={section} title={section === 'warmup' ? 'Warm-up' : section === 'main' ? 'Main workout' : 'Cooldown'} count={template.sections[section].length} defaultOpen={section !== 'cooldown'}>{template.sections[section].map((exercise) => <ExerciseItem key={exercise.id} exercise={exercise} activity={activities.find((item) => item.exerciseId === exercise.id)!} previous={previous?.activities.find((item) => item.exerciseName === exercise.name)} unit={store.settings.unit} onChange={(change) => updateActivity(exercise.id, change)} />)}</WorkoutSection>)}
    <div className="finish-bar"><div><small>WORKOUT PROGRESS</small><strong>{completed}/{activities.length}</strong></div><Button onClick={finish}>Finish workout <Check size={18}/></Button></div>
  </div>
}

function WorkoutSection({ title, count, children, defaultOpen }: { title: string; count: number; children: React.ReactNode; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return <section className="workout-section"><button className="section-toggle" onClick={() => setOpen((value) => !value)}><div><p className="eyebrow">{count} ACTIVITIES</p><h2>{title}</h2></div>{open ? <ChevronUp/> : <ChevronDown/>}</button>{open && <div className="exercise-list">{children}</div>}</section>
}

function ExerciseItem({ exercise, activity, previous, unit, onChange }: { exercise: Exercise; activity: ActivityEntry; previous?: ActivityEntry; unit: string; onChange: (update: (activity: ActivityEntry) => ActivityEntry) => void }) {
  const [timerVisible, setTimerVisible] = useState(false)
  const setActivity = (update: Partial<ActivityEntry>) => onChange((item) => ({ ...item, ...update }))
  const previousLabel = (index: number) => { const prior = previous?.sets[index]; return prior?.complete ? `${prior.weight || '—'} ${unit} × ${prior.reps || '—'}` : 'No previous data' }
  if (exercise.type !== 'strength') return <Card className={`check-exercise ${activity.completed ? 'done' : ''}`}><label><input type="checkbox" checked={activity.completed} onChange={(e) => setActivity({ completed: e.target.checked })}/><span><strong>{exercise.name}</strong>{exercise.instructions && <small>{exercise.instructions}</small>}<small>{exercise.target}</small></span><i><Check size={15}/></i></label></Card>
  return <Card className={`strength-exercise ${activity.sets.some((set) => set.complete) ? 'done' : ''}`}><div className="exercise-title"><div><h3>{exercise.name}</h3><p>{exercise.target} · {exercise.sets} sets · {exercise.rest}s rest</p></div><Button variant="ghost" onClick={() => setTimerVisible((value) => !value)} title="Open rest timer"><TimerReset size={18}/></Button></div>{timerVisible && <RestTimer seconds={exercise.rest ?? 90}/>}<div className="set-grid set-head"><span>SET</span><span>PREVIOUS</span><span>WEIGHT</span><span>REPS</span><span>DONE</span></div>{activity.sets.map((set, index) => <div className="set-grid" key={set.id}><b>{index + 1}</b><small>{previousLabel(index)}</small><Input aria-label={`${exercise.name} set ${index + 1} weight`} inputMode="decimal" placeholder={unit} value={set.weight} onChange={(e) => onChange((item) => ({ ...item, sets: item.sets.map((entry) => entry.id === set.id ? { ...entry, weight: e.target.value } : entry) }))}/><Input aria-label={`${exercise.name} set ${index + 1} reps`} inputMode="numeric" placeholder="reps" value={set.reps} onChange={(e) => onChange((item) => ({ ...item, sets: item.sets.map((entry) => entry.id === set.id ? { ...entry, reps: e.target.value } : entry) }))}/><input className="set-check" aria-label={`Complete set ${index + 1}`} type="checkbox" checked={set.complete} onChange={(e) => onChange((item) => ({ ...item, sets: item.sets.map((entry) => entry.id === set.id ? { ...entry, complete: e.target.checked } : entry) }))}/></div>)}<div className="set-actions"><Button variant="ghost" onClick={() => onChange((item) => ({ ...item, sets: [...item.sets, setBlank()] }))}><Plus size={15}/> Add set</Button>{activity.sets.length > 1 && <Button variant="ghost" onClick={() => onChange((item) => ({ ...item, sets: item.sets.slice(0, -1) }))}><Minus size={15}/> Remove</Button>}</div></Card>
}

function RestTimer({ seconds }: { seconds: number }) {
  const [remaining, setRemaining] = useState(seconds)
  const [playing, setPlaying] = useState(false)
  useEffect(() => { if (!playing || remaining <= 0) return; const timer = window.setInterval(() => setRemaining((value) => value - 1), 1000); return () => window.clearInterval(timer) }, [playing, remaining])
  useEffect(() => { if (remaining === 0) { setPlaying(false); navigator.vibrate?.([100, 50, 100]) } }, [remaining])
  return <div className="inline-timer"><strong>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</strong><Button variant="secondary" onClick={() => setPlaying((value) => !value)}>{playing ? 'Pause' : 'Start'}</Button><Button variant="ghost" onClick={() => { setRemaining(seconds); setPlaying(false) }}><RotateCcw size={16}/></Button></div>
}

function RunningPanel({ kind, value, onChange }: { kind: WorkoutKind; value: RunningMetrics; onChange: (value: RunningMetrics) => void }) {
  return <Card className="running-panel"><p className="eyebrow">RUN METRICS</p><div className="metric-inputs"><label>Distance (km)<Input inputMode="decimal" value={value.distance} onChange={(e) => onChange({ ...value, distance: e.target.value })} placeholder="0.00"/></label><label>Duration (min)<Input inputMode="numeric" value={value.duration} onChange={(e) => onChange({ ...value, duration: e.target.value })} placeholder="00"/></label><label>Avg heart rate<Input inputMode="numeric" value={value.heartRate} onChange={(e) => onChange({ ...value, heartRate: e.target.value })} placeholder="optional"/></label></div>{kind === 'stamina' && <IntervalTimer/>}</Card>
}

function IntervalTimer() {
  const [interval, setIntervalNumber] = useState(1)
  const [fast, setFast] = useState(true)
  const [seconds, setSeconds] = useState(60)
  const [running, setRunning] = useState(false)
  useEffect(() => { if (!running) return; const id = window.setInterval(() => setSeconds((value) => value - 1), 1000); return () => window.clearInterval(id) }, [running])
  useEffect(() => { if (seconds > 0) return; navigator.vibrate?.(100); if (fast) { setFast(false); setSeconds(120) } else if (interval < 5) { setIntervalNumber((value) => value + 1); setFast(true); setSeconds(60) } else setRunning(false) }, [seconds, fast, interval])
  return <div className="interval-timer"><p className="eyebrow">INTERVAL {interval} OF 5</p><strong>{fast ? 'FASTER RUNNING' : 'RECOVERY'}</strong><b>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</b><div><Button onClick={() => setRunning((value) => !value)}>{running ? 'Pause' : 'Start / resume'} <Play size={15}/></Button><Button variant="ghost" onClick={() => { setIntervalNumber(1); setFast(true); setSeconds(60); setRunning(false) }}>Reset</Button></div></div>
}

function YogaRounds() { const [rounds, setRounds] = useState(0); return <Card className="yoga-rounds"><p className="eyebrow">SURYA NAMASKAR</p><strong>{rounds} / 5 rounds</strong><div><Button variant="secondary" onClick={() => setRounds(Math.max(0, rounds - 1))}><Minus size={16}/></Button><Button onClick={() => setRounds(Math.min(5, rounds + 1))}><Plus size={16}/> Add round</Button></div></Card> }

function Completion({ summary, onDone }: { summary: { completed: number; activities: number; sets: number; volume: number; previous?: ActivityEntry | unknown; name: string; kind: WorkoutKind }; onDone: () => void }) {
  return <div className="completion"><Trophy/><p className="eyebrow">SESSION COMPLETE</p><h1>Strong work.</h1><p>{summary.name} has been saved to your history.</p><div className="completion-stats"><div><b>{summary.completed}</b><span>activities</span></div><div><b>{summary.sets}</b><span>sets</span></div><div><b>{Math.round(summary.volume)}</b><span>kg volume</span></div></div>{!summary.previous && <div className="personal-best">First recorded {summary.kind} session — your next session will have a comparison.</div>}<Button onClick={onDone}>View history</Button></div>
}
