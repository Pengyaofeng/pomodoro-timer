import React from 'react'
import { useTimer } from '../context/TimerContext'

export default function Controls() {
  const { state, start, pause, reset, setMode } = useTimer()
  const { status, mode } = state

  const skip = () => setMode(mode === 'work' ? 'shortBreak' : 'work')

  return (
    <div className="controls">
      <button className="control-btn secondary" onClick={reset} title="重置">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
        </svg>
      </button>

      <button
        className={`control-btn primary ${status === 'running' ? 'pause' : 'start'}`}
        onClick={status === 'running' ? pause : start}
      >
        {status === 'running' ? (
          <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      <button className="control-btn secondary" onClick={skip} title="跳过">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
        </svg>
      </button>
    </div>
  )
}
