import type { AppSettings, Store } from '../types'

export const defaultSettings: AppSettings = {
  cycleStart: new Date().toISOString().slice(0, 10),
  manualWeek: null,
  defaultRest: 90,
  unit: 'kg',
  schedule: { 0: 'rest', 1: 'push', 2: 'endurance', 3: 'pull', 4: 'stamina', 5: 'legs', 6: 'yoga' },
  exerciseSettings: {},
  routineExtras: {},
}

const key = 'pulse-gym-store-v1'

export function readStore(): Store {
  try {
    const saved = localStorage.getItem(key)
    if (saved) {
      const parsed = JSON.parse(saved) as Store
      return { settings: { ...defaultSettings, ...parsed.settings, exerciseSettings: parsed.settings?.exerciseSettings ?? {}, routineExtras: parsed.settings?.routineExtras ?? {} }, sessions: parsed.sessions ?? [], passcodes: parsed.passcodes }
    }
  } catch { /* Start fresh if a corrupt offline cache is encountered. */ }
  return { settings: defaultSettings, sessions: [] }
}

export function writeStore(store: Store) {
  localStorage.setItem(key, JSON.stringify(store))
}

export async function hashPasscode(value: string) {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const href = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.click()
  URL.revokeObjectURL(href)
}
