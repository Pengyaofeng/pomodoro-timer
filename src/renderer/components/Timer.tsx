import React from 'react'
import { useTimer, MODE_CONFIG } from '../context/TimerContext'

const RING_RADIUS = 120
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const POMODORO_DOTS = [0, 1, 2, 3]

export default function Timer() {
  const { state, formattedTime, progress } = useTimer()
  const { mode, pomodoroCount } = state
  const color = MODE_CONFIG[mode].color
  const strokeDashoffset = RING_CIRCUMFERENCE - (progress / 100) * RING_CIRCUMFERENCE

  return (
    <div className="timer-container">
      <svg className="progress-ring" width="280" height="280" viewBox="0 0 280 280">
        <circle cx="140" cy="140" r={RING_RADIUS} fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="8" />
        <circle
          cx="140" cy="140" r={RING_RADIUS}
          fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          transform="rotate(-90 140 140)"
          style={{ strokeDasharray: RING_CIRCUMFERENCE, strokeDashoffset, transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>

      <div className="time-display">
        <div className={`time-value ${state.status === 'running' ? 'active' : ''}`}>{formattedTime}</div>
        <div className="mode-label">{MODE_CONFIG[mode].label}</div>
      </div>

      <div className="pomodoro-count">
        {POMODORO_DOTS.map(i => (
          <span key={i} className={`pomodoro-dot ${i < pomodoroCount % 4 ? 'active' : ''}`} />
        ))}
      </div>
    </div>
  )
}
