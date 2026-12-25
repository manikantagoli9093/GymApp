import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getTemplate } from '../data/programme'
import { dateKey } from '../lib/date'
import { defaultSettings, hashPasscode, readStore, writeStore } from '../lib/storage'
import type { ActivityEntry, AppSettings, ExerciseSetting, PasscodeHashes, RunningMetrics, Store, Variation, WorkoutKind, WorkoutSession } from '../types'

interface NewSession {
  kind: WorkoutKind
  variation: Variation
  startedAt: string
  activities: ActivityEntry[]
  running?: RunningMetrics
}

interface AppContextValue {
  store: Store
  ready: boolean
  unlocked: boolean
  adminUnlocked: boolean
  setupPasscodes: (passcodes: { passcode: string; admin: string }) => Promise<void>
  verifyPasscode: (stage: 'passcode' | 'admin', value: string) => Promise<boolean>
  unlock: () => void
  lock: () => void
  setAdminUnlocked: (value: boolean) => void
  updateSettings: (update: Partial<AppSettings>) => void
  updateExercise: (id: string, update: ExerciseSetting) => void
  completeSession: (session: NewSession) => void
  deleteSession: (id: string) => void
  importStore: (store: Store) => void
}

const AppContext = createContext<AppContextValue | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store>(() => readStore())
  const [ready, setReady] = useState(false)
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('pulse-unlocked') === 'yes')
  const [adminUnlocked, setAdminUnlocked] = useState(false)

  useEffect(() => { setReady(true) }, [])
  useEffect(() => { if (ready) writeStore(store) }, [store, ready])

  const value = useMemo<AppContextValue>(() => ({
    store,
    ready,
    unlocked,
    adminUnlocked,
    async setupPasscodes(passcodes) {
      const hashes: PasscodeHashes = {
        passcode: await hashPasscode(passcodes.passcode),
        admin: await hashPasscode(passcodes.admin),
      }
      setStore((current) => ({ ...current, passcodes: hashes }))
    },
    async verifyPasscode(stage, value) {
      const hashes = store.passcodes
      const expected = stage === 'admin'
        ? hashes?.admin
        : hashes && ('passcode' in hashes ? hashes.passcode : hashes.passcode1)
      if (!expected) return false
      return (await hashPasscode(value)) === expected
    },
    unlock() { sessionStorage.setItem('pulse-unlocked', 'yes'); setUnlocked(true) },
    lock() { sessionStorage.removeItem('pulse-unlocked'); setUnlocked(false); setAdminUnlocked(false) },
    setAdminUnlocked,
    updateSettings(update) {
      setStore((current) => ({ ...current, settings: { ...current.settings, ...update } }))
    },
    updateExercise(id, update) {
      setStore((current) => ({ ...current, settings: { ...current.settings, exerciseSettings: { ...current.settings.exerciseSettings, [id]: { ...current.settings.exerciseSettings[id], ...update } } } }))
    },
    completeSession(input) {
      const completedAt = new Date().toISOString()
      const started = new Date(input.startedAt).getTime()
      const template = getTemplate(input.kind, input.variation ?? 'A')
      const snapshot = structuredClone(template)
      const session: WorkoutSession = { id: crypto.randomUUID(), date: dateKey(), name: template.name, kind: input.kind, variation: input.variation, startedAt: input.startedAt, completedAt, durationSeconds: Math.max(1, Math.round((Date.now() - started) / 1000)), activities: input.activities, running: input.running, snapshot }
      setStore((current) => ({ ...current, sessions: [session, ...current.sessions] }))
    },
    deleteSession(id) { setStore((current) => ({ ...current, sessions: current.sessions.filter((session) => session.id !== id) })) },
    importStore(next) { setStore({ settings: { ...defaultSettings, ...next.settings, exerciseSettings: next.settings?.exerciseSettings ?? {}, routineExtras: next.settings?.routineExtras ?? {} }, sessions: next.sessions ?? [], passcodes: store.passcodes }) },
  }), [adminUnlocked, ready, store, unlocked])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
