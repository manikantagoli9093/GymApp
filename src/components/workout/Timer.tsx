import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../common/Ui'

export function Timer({ initialSeconds = 60, label = 'Timer' }: { initialSeconds?: number; label?: string }) {
  const [seconds, setSeconds] = useState(initialSeconds)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running || seconds <= 0) return
    const id = window.setInterval(() => setSeconds((value) => value - 1), 1000)
    return () => window.clearInterval(id)
  }, [running, seconds])
  useEffect(() => { if (seconds === 0 && running) { setRunning(false); navigator.vibrate?.([120, 60, 120]) } }, [seconds, running])
  const min = Math.floor(seconds / 60).toString().padStart(2, '0')
  const sec = (seconds % 60).toString().padStart(2, '0')
  return <div className="timer"><span>{label}</span><strong>{min}:{sec}</strong><div><Button variant="secondary" onClick={() => setRunning((value) => !value)}>{running ? <Pause size={17}/> : <Play size={17}/>}</Button><Button variant="ghost" onClick={() => { setSeconds(initialSeconds); setRunning(false) }}><RotateCcw size={17}/></Button></div></div>
}
