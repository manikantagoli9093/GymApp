import { ArrowRight, Check, Dumbbell, Moon, Play, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, SectionTitle } from '../components/common/Ui'
import { getTemplate, scheduleLabels } from '../data/programme'
import { currentVariation, dayKind, formatLongDate, isCompletedOn, trainingWeek, weekDates } from '../lib/date'
import { useApp } from '../context/AppContext'

export function Home() {
  const { store } = useApp()
  const now = new Date()
  const kind = dayKind(store.settings, now)
  const variation = currentVariation(store.settings)
  const template = getTemplate(kind, variation ?? 'A')
  const week = trainingWeek(store.settings)
  const dates = weekDates(now)
  const completed = store.sessions.filter((session) => dates.some((date) => session.date === date.toISOString().slice(0, 10))).length
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  return <div className="stack home-page">
    <section className="hero"><p className="eyebrow">{formatLongDate(now)}</p><h1>{greeting}</h1><p className="subtle">Training week {week} · Programme {variation ?? '—'}</p></section>
    {kind === 'rest' ? <Card className="rest-card"><Moon className="accent-icon"/><p className="eyebrow">REST DAY</p><h2>Recovery is training, too.</h2><p>Take a gentle walk, hydrate, and let your body adapt. You’ve completed {completed} sessions this week.</p></Card> : <Card className="today-card"><div className="today-card-top"><div><p className="eyebrow">TODAY’S WORKOUT</p><h2>{template.name}</h2><p>{variation && `Week ${variation} · `}{template.sections.main.length} exercises · ~{template.estimatedMinutes} min</p></div><span className="workout-mark"><Dumbbell size={25}/></span></div><Link to={`/workouts/${kind}`}><Button className="full">Start workout <Play size={17}/></Button></Link></Card>}
    <SectionTitle eyebrow="YOUR WEEK" title={`${completed}/6 sessions`} action={<Link className="text-link" to="/workouts">View plans <ArrowRight size={15}/></Link>}/>
    <div className="week-overview">{dates.map((date) => { const itemKind = dayKind(store.settings, date); const isToday = date.toDateString() === now.toDateString(); const complete = isCompletedOn(store.sessions, itemKind, date); const missed = date < new Date(now.getFullYear(), now.getMonth(), now.getDate()) && !complete && itemKind !== 'rest'; return <Link to={`/workouts/${itemKind}`} key={date.toISOString()} className={`day-card ${isToday ? 'today' : ''} ${missed ? 'missed' : ''}`}><span>{date.toLocaleDateString('en-US', { weekday: 'short' })}</span><strong>{date.getDate()}</strong><small>{scheduleLabels[itemKind].replace('Running – ', '')}</small>{complete && <i><Check size={13}/></i>}</Link> })}</div>
    <Card className="tip-card"><Sparkles size={19}/><div><strong>Progress, not perfection.</strong><p>Your previous equivalent session appears beside every working set.</p></div></Card>
  </div>
}
