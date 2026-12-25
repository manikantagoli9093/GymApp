import type { AppSettings, Variation, WorkoutKind, WorkoutSession } from '../types'

export const dateKey = (date = new Date()) => date.toISOString().slice(0, 10)

export function trainingWeek(settings: AppSettings, now = new Date()) {
  if (settings.manualWeek) return Math.max(1, Math.min(8, settings.manualWeek))
  const start = new Date(`${settings.cycleStart}T00:00:00`)
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const elapsed = Math.floor((local.getTime() - start.getTime()) / 86_400_000)
  return ((Math.max(0, Math.floor(elapsed / 7)) % 8) + 1)
}

export function currentVariation(settings: AppSettings): Variation {
  return trainingWeek(settings) % 2 === 1 ? 'A' : 'B'
}

export function dayKind(settings: AppSettings, date = new Date()): WorkoutKind {
  return settings.schedule[date.getDay()]
}

export function formatLongDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(date).toUpperCase()
}

export function isCompletedOn(sessions: WorkoutSession[], kind: WorkoutKind, date: Date) {
  const key = dateKey(date)
  return sessions.some((session) => session.date === key && session.kind === kind)
}

export function durationLabel(seconds: number) {
  const m = Math.max(0, Math.round(seconds / 60))
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`
}

export function weekDates(now = new Date()) {
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + index)
    return day
  })
}
