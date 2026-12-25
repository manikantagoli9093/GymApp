export type WorkoutKind = 'push' | 'pull' | 'legs' | 'endurance' | 'stamina' | 'yoga' | 'rest'
export type Variation = 'A' | 'B' | null
export type SectionType = 'warmup' | 'main' | 'cooldown'

export interface Exercise {
  id: string
  name: string
  instructions?: string
  target: string
  sets?: number
  rest?: number
  type?: 'strength' | 'timed' | 'checklist'
}

export interface WorkoutTemplate {
  kind: WorkoutKind
  name: string
  description: string
  estimatedMinutes: number
  variation: Variation
  reminder?: string
  sections: Record<SectionType, Exercise[]>
}

export interface SetEntry {
  id: string
  weight: string
  reps: string
  complete: boolean
}

export interface ActivityEntry {
  exerciseId: string
  exerciseName: string
  type: 'strength' | 'checklist'
  completed: boolean
  sets: SetEntry[]
}

export interface RunningMetrics {
  distance: string
  duration: string
  heartRate: string
}

export interface WorkoutSession {
  id: string
  date: string
  kind: WorkoutKind
  name: string
  variation: Variation
  startedAt: string
  completedAt: string
  durationSeconds: number
  activities: ActivityEntry[]
  running?: RunningMetrics
  snapshot: WorkoutTemplate
}

export interface ExerciseSetting {
  name?: string
  instructions?: string
  target?: string
  sets?: number
  rest?: number
  enabled?: boolean
}

export interface AppSettings {
  cycleStart: string
  manualWeek: number | null
  defaultRest: number
  unit: 'kg' | 'lb'
  schedule: Record<number, WorkoutKind>
  exerciseSettings: Record<string, ExerciseSetting>
  routineExtras: Partial<Record<WorkoutKind, Exercise[]>>
}

export type PasscodeHashes =
  | { passcode: string; admin: string }
  | { passcode1: string; passcode2: string; admin: string }

export interface Store {
  settings: AppSettings
  sessions: WorkoutSession[]
  passcodes?: PasscodeHashes
}
