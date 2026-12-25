import type { Exercise, WorkoutKind, WorkoutTemplate } from '../types'

const checklist = (id: string, name: string, target: string, instructions = ''): Exercise => ({ id, name, target, instructions, type: 'checklist' })
const strength = (id: string, name: string, target = '8–12 reps', sets = 3, rest = 90): Exercise => ({ id, name, target, sets, rest, type: 'strength' })

const pushWarmup = [
  checklist('arm-circles', 'Arm circles', '1 min'), checklist('shoulder-rolls', 'Shoulder rolls', '1 min'),
  checklist('band-pull-aparts', 'Band pull-aparts', '15 reps'), checklist('wall-push-ups', 'Wall push-ups', '10 reps'),
  checklist('light-db-press', 'Light dumbbell shoulder press', '12 reps'),
]
const pushCooldown = [
  checklist('doorway-chest', 'Doorway chest stretch', '30 sec'), checklist('overhead-triceps', 'Overhead triceps stretch', '30 sec each'),
  checklist('cross-body-shoulder', 'Cross-body shoulder stretch', '30 sec each'), checklist('child-pose', "Child's pose", '60 sec'), checklist('slow-breathing', 'Slow breathing', '1–2 min'),
]
const pullWarmup = [
  checklist('cat-cow', 'Cat-cow', '10 reps'), checklist('torso-rotations', 'Standing torso rotations', '15 each side'),
  checklist('pull-aparts-2x15', 'Band pull-aparts', '2 × 15'), checklist('band-pulldowns', 'Straight-arm band pulldowns', '1 × 15'),
  checklist('scapular-pullups', 'Scapular pull-ups or hangs', '1 × 8–10'),
]
const pullCooldown = [
  checklist('child-pose-arms', "Child's pose with arms extended", '45 sec'), checklist('thread-needle', 'Thread the needle', '30 sec each'),
  checklist('forward-fold', 'Seated forward fold', '45 sec'), checklist('biceps-wall', 'Biceps wall stretch', '30 sec each'), checklist('pull-breathing', 'Slow breathing', '1–2 min'),
]
const legWarmup = [
  checklist('treadmill-walk', 'Brisk treadmill walking', '3 min'), checklist('leg-swings', 'Leg swings', '12 each leg'),
  checklist('bodyweight-squats', 'Bodyweight squats', '15 reps'), checklist('walking-lunges', 'Walking lunges', '10 each leg'),
  checklist('glute-bridges', 'Glute bridges', '15 reps'), checklist('ankle-mobility', 'Ankle mobility', '10 each side'),
]
const legCooldown = [
  checklist('standing-quad', 'Standing quad stretch', '30 sec each'), checklist('hamstring-stretch', 'Hamstring stretch', '30 sec each'),
  checklist('hip-flexor-stretch', 'Hip flexor stretch', '30 sec each'), checklist('calf-stretch', 'Calf stretch', '30 sec each'), checklist('figure-four', 'Figure-four glute stretch', '30 sec each'), checklist('relaxed-walking', 'Relaxed walking', '2 min'),
]

export const templates: WorkoutTemplate[] = [
  {
    kind: 'push', name: 'Push Day', variation: 'A', description: 'Chest, shoulders and triceps.', estimatedMinutes: 65,
    sections: { warmup: pushWarmup, main: [strength('barbell-bench', 'Barbell bench press'), strength('incline-db-press', 'Incline dumbbell press'), strength('seated-shoulder', 'Seated shoulder press'), strength('db-lateral', 'Dumbbell lateral raises', '12–15 reps', 3, 60), strength('cable-pushdown', 'Triceps cable push down'), strength('overhead-extension', 'Overhead tricep extension')], cooldown: pushCooldown },
  },
  {
    kind: 'push', name: 'Push Day', variation: 'B', description: 'Chest, shoulders and triceps.', estimatedMinutes: 65,
    sections: { warmup: pushWarmup, main: [strength('inline-barbell', 'Inline barbell bench press'), strength('flat-db-chest', 'Flat dumbbell chest press'), strength('arnold-press', 'Arnold shoulder press'), strength('cable-lateral', 'Cable lateral raises', '12–15 reps', 3, 60), strength('skull-crushers', 'EZ-bar skull crushers'), strength('rope-pushdown', 'Rope triceps pushdown')], cooldown: pushCooldown },
  },
  {
    kind: 'pull', name: 'Pull Day', variation: 'A', description: 'Back and biceps.', estimatedMinutes: 65, reminder: 'Perform 2 lighter warm-up sets before your first heavy back exercise.',
    sections: { warmup: pullWarmup, main: [strength('lat-pulldown', 'Lat pulldown'), strength('seated-cable-row', 'Seated cable row'), strength('one-arm-row', 'One-arm dumbbell row'), strength('face-pulls', 'Face pulls', '12–15 reps', 3, 60), strength('barbell-curl', 'Barbell biceps curl'), strength('hammer-curls', 'Hammer curls')], cooldown: pullCooldown },
  },
  {
    kind: 'pull', name: 'Pull Day', variation: 'B', description: 'Back and biceps.', estimatedMinutes: 65, reminder: 'Perform 2 lighter warm-up sets before your first heavy back exercise.',
    sections: { warmup: pullWarmup, main: [strength('pullups', 'Assisted pull-ups or pull-ups'), strength('chest-supported-row', 'Chest-supported row'), strength('close-grip-pulldown', 'Close-grip lat pulldown'), strength('reverse-pec-deck', 'Reverse pec deck', '12–15 reps', 3, 60), strength('incline-db-curls', 'Incline dumbbell curls'), strength('cable-hammer', 'Cable hammer curls')], cooldown: pullCooldown },
  },
  {
    kind: 'legs', name: 'Leg Day', variation: 'A', description: 'Quads, hamstrings and calves.', estimatedMinutes: 70, reminder: 'Perform 2–4 progressive warm-up sets before heavy squats, depending on your working weight.',
    sections: { warmup: legWarmup, main: [strength('barbell-squats', 'Barbell squats'), strength('leg-press', 'Leg press'), strength('rdl', 'Romanian deadlift'), strength('leg-extensions', 'Leg extensions', '12–15 reps', 3, 60), strength('lying-leg-curls', 'Lying leg curls'), strength('standing-calf', 'Standing calf raises', '12–15 reps', 3, 60)], cooldown: legCooldown },
  },
  {
    kind: 'legs', name: 'Leg Day', variation: 'B', description: 'Quads, hamstrings and calves.', estimatedMinutes: 70, reminder: 'Perform 2–4 progressive warm-up sets before heavy squats, depending on your working weight.',
    sections: { warmup: legWarmup, main: [strength('hack-squat', 'Hack squat'), strength('bulgarian-split', 'Bulgarian split squats'), strength('hip-thrust', 'Hip thrust'), strength('seated-leg-curls', 'Seated leg curls'), strength('leg-extensions-b', 'Leg extensions', '12–15 reps', 3, 60), strength('lying-leg-curls-b', 'Lying leg curls'), strength('standing-calf-b', 'Standing calf raises', '12–15 reps', 3, 60)], cooldown: legCooldown },
  },
  {
    kind: 'endurance', name: 'Running – Endurance', variation: null, description: 'Build a comfortable aerobic base.', estimatedMinutes: 40,
    sections: { warmup: [checklist('end-walk', 'Brisk walking', '3 min'), checklist('end-swings', 'Leg swings', '10 each leg'), checklist('end-lunges', 'Walking lunges', '10 each leg'), checklist('ankle-circles', 'Ankle circles', '10 each direction'), checklist('easy-jog', 'Easy jogging', '2 min')], main: [checklist('run-walk', 'Brisk walking', '5 minutes'), checklist('comfortable-running', 'Comfortable running', '20–30 minutes'), checklist('walking-cooldown', 'Walking cooldown', '5 minutes')], cooldown: [checklist('slow-walking', 'Slow walking', '3–5 min'), checklist('run-calf', 'Calf stretch', '30 sec each'), checklist('run-hamstring', 'Hamstring stretch', '30 sec each'), checklist('run-quad', 'Quad stretch', '30 sec each'), checklist('run-hip', 'Hip flexor stretch', '30 sec each')] },
  },
  {
    kind: 'stamina', name: 'Running – Stamina Development', variation: null, description: 'Five faster/recovery intervals.', estimatedMinutes: 40,
    sections: { warmup: [checklist('stam-jog', 'Easy jogging', '5 min'), checklist('stam-swings', 'Leg swings', '10 each leg'), checklist('stam-lunges', 'Walking lunges', '10 each leg'), checklist('high-knees', 'High knees', '2 × 20 sec'), checklist('butt-kicks', 'Butt kicks', '2 × 20 sec'), checklist('accelerations', 'Relaxed accelerations', '2 × 15 sec')], main: [checklist('easy-jog-walk', 'Walking and easy jogging', '5 min'), checklist('faster-running', 'Faster running', '1 min × 5'), checklist('recovery-jog', 'Slow jogging or walking', '2 min × 5'), checklist('stam-cooldown-walk', 'Cooldown walking', '5 min')], cooldown: [checklist('after-jog', 'Slow jogging/walking', '5 min'), checklist('stam-calf', 'Calf stretch', '30 sec each'), checklist('stam-hamstring', 'Hamstring stretch', '30 sec each'), checklist('stam-hip', 'Hip flexor stretch', '30 sec each'), checklist('stam-breath', 'Slow breathing', '1 min')] },
  },
  {
    kind: 'yoga', name: 'Yoga & Mobility', variation: null, description: 'Move, breathe and reset.', estimatedMinutes: 35,
    sections: { warmup: [checklist('neck-movements', 'Gentle neck movements', '30 sec'), checklist('yoga-shoulder-rolls', 'Shoulder rolls', '30 sec'), checklist('yoga-cat-cow', 'Cat-cow', '10 repetitions'), checklist('spinal-rotations', 'Gentle spinal rotations', '5 each side'), checklist('yoga-walk', 'Easy walking', '2 min')], main: [checklist('surya', 'Surya Namaskar', '5 rounds'), checklist('downward-dog', 'Downward-facing dog', '45 sec'), checklist('bhujangasana', 'Bhujangasana', '30 sec'), checklist('butterfly', 'Butterfly pose', '1 min'), checklist('pigeon', 'Pigeon pose', '45 sec each'), checklist('yoga-child', "Child's pose", '1 min'), checklist('seated-forward-bend', 'Seated forward bend', '45 sec'), checklist('anulom', 'Anulom Vilom', '5 min'), checklist('shavasana', 'Shavasana', '5 min')], cooldown: [checklist('after-shavasana', 'Shavasana', '3 min'), checklist('diaphragmatic', 'Deep diaphragmatic breathing', '2 min')] },
  },
  { kind: 'rest', name: 'Rest Day', variation: null, description: 'Recover well. A gentle walk or mobility flow is optional.', estimatedMinutes: 0, sections: { warmup: [], main: [], cooldown: [] } },
]

export const scheduleLabels: Record<WorkoutKind, string> = {
  push: 'Push Day', pull: 'Pull Day', legs: 'Leg Day', endurance: 'Running – Endurance', stamina: 'Running – Stamina Development', yoga: 'Yoga & Mobility', rest: 'Rest Day',
}

export function getTemplate(kind: WorkoutKind, variation: 'A' | 'B' = 'A') {
  return templates.find((item) => item.kind === kind && (item.variation === variation || item.variation === null)) ?? templates[templates.length - 1]
}

export const allExercises = templates.flatMap((template) => Object.values(template.sections).flat()).filter((exercise, index, list) => list.findIndex((item) => item.name === exercise.name) === index)
