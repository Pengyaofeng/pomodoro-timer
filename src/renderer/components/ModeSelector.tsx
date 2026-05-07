import React from 'react'
import { useTimer, MODE_CONFIG, TimerMode } from '../context/TimerContext'

const modes: TimerMode[] = ['work', 'shortBreak', 'longBreak']

export default function ModeSelector() {
  const { state, setMode } = useTimer()
  const { mode, status } = state

  return (
    <div className="mode-selector">
      {modes.map(key => (
        <button
          key={key}
          className={`mode-btn ${mode === key ? 'active' : ''}`}
          onClick={() => { if (status !== 'running') setMode(key) }}
          disabled={status === 'running'}
        >
          {MODE_CONFIG[key].label}
        </button>
      ))}
    </div>
  )
}
