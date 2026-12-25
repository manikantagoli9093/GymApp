import { ChevronRight, Clock, Dumbbell, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, SectionTitle } from '../components/common/Ui'
import { getTemplate, scheduleLabels } from '../data/programme'
import { currentVariation, dayKind, weekDates } from '../lib/date'
import { useApp } from '../context/AppContext'

export function Workouts() {
  const { store } = useApp()
  const variation = currentVariation(store.settings)
  return <div className="stack"><section className="page-intro"><p className="eyebrow">YOUR PLAN</p><h1>Workouts</h1><p>Programme {variation} is active for gym days.</p></section><SectionTitle title="This week" />
    <div className="workout-list">{weekDates().map((date) => { const kind = dayKind(store.settings, date); const template = getTemplate(kind, variation ?? 'A'); return <Link to={`/workouts/${kind}`} key={date.toISOString()}><Card className="workout-list-card"><span className="date-badge"><small>{date.toLocaleDateString('en-US', { weekday: 'short' })}</small><b>{date.getDate()}</b></span><div><h3>{scheduleLabels[kind]}</h3><p>{kind === 'rest' ? 'Recovery and reset' : `${template.sections.main.length} exercises · ${template.estimatedMinutes} min`}</p></div>{kind === 'rest' ? <ChevronRight size={20}/> : <Play className="accent" size={20}/>}</Card></Link> })}</div><SectionTitle title="Browse routines"/><div className="routine-grid">{(['push', 'pull', 'legs', 'endurance', 'stamina', 'yoga'] as const).map((kind) => { const workout = getTemplate(kind, variation ?? 'A'); return <Link to={`/workouts/${kind}`} key={kind}><Card><Dumbbell size={19}/><h3>{workout.name}</h3><p><Clock size={14}/>{workout.estimatedMinutes} min</p></Card></Link> })}</div></div>
}
