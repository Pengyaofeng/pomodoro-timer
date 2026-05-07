import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback, ReactNode } from 'react'

export type TimerMode = 'work' | 'shortBreak' | 'longBreak'
export type TimerStatus = 'idle' | 'running' | 'paused'

export const MODE_CONFIG: Record<TimerMode, { duration: number; color: string; label: string }> = {
  work: { duration: 25 * 60, color: '#e94560', label: '专注' },
  shortBreak: { duration: 5 * 60, color: '#0f3460', label: '短休息' },
  longBreak: { duration: 15 * 60, color: '#16213e', label: '长休息' }
}

interface TimerState {
  mode: TimerMode
  timeLeft: number
  status: TimerStatus
  pomodoroCount: number
}

type TimerAction =
  | { type: 'TICK' }
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'SET_MODE'; payload: TimerMode }
  | { type: 'COMPLETE' }

const initialState: TimerState = {
  mode: 'work',
  timeLeft: MODE_CONFIG.work.duration,
  status: 'idle',
  pomodoroCount: 0
}

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'TICK':
      if (state.status !== 'running' || state.timeLeft === 0) return state
      return { ...state, timeLeft: state.timeLeft - 1 }

    case 'START':
      return { ...state, status: 'running' }

    case 'PAUSE':
      return { ...state, status: 'paused' }

    case 'RESET':
      return { ...state, timeLeft: MODE_CONFIG[state.mode].duration, status: 'idle' }

    case 'SET_MODE':
      return { ...state, mode: action.payload, timeLeft: MODE_CONFIG[action.payload].duration, status: 'idle' }

    case 'COMPLETE': {
      const newCount = state.mode === 'work' ? state.pomodoroCount + 1 : state.pomodoroCount
      const nextMode: TimerMode = state.mode === 'work'
        ? (newCount % 4 === 0 ? 'longBreak' : 'shortBreak')
        : 'work'

      return { ...state, mode: nextMode, timeLeft: MODE_CONFIG[nextMode].duration, status: 'idle', pomodoroCount: newCount }
    }

    default:
      return state
  }
}

interface TimerContextType {
  state: TimerState
  formattedTime: string
  progress: number
  start: () => void
  pause: () => void
  reset: () => void
  setMode: (mode: TimerMode) => void
}

const TimerContext = createContext<TimerContextType | undefined>(undefined)

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function TimerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(timerReducer, initialState)
  const intervalRef = useRef<number | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)

  // Single interval, managed at provider level
  useEffect(() => {
    if (state.status === 'running') {
      intervalRef.current = window.setInterval(() => dispatch({ type: 'TICK' }), 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [state.status])

  // Alarm + notification on completion
  useEffect(() => {
    if (state.timeLeft !== 0 || state.status !== 'running') return

    // Play alarm tone
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContext()
    const ctx = audioCtxRef.current
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(800, ctx.currentTime)
    osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1)
    osc.frequency.setValueAtTime(800, ctx.currentTime + 0.2)
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.5)
    osc.onended = () => {
      gain.disconnect()
      osc.disconnect()
    }

    // System notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('番茄钟', {
        body: state.mode === 'work' ? '工作时间结束，休息一下吧！' : '休息结束，继续加油！'
      })
    }

    // Flash window
    window.electronAPI?.flashWindow()

    dispatch({ type: 'COMPLETE' })
  }, [state.timeLeft, state.status, state.mode])

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => { audioCtxRef.current?.close() }
  }, [])

  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }, [])

  const start = useCallback(() => {
    requestNotificationPermission()
    dispatch({ type: 'START' })
  }, [requestNotificationPermission])

  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), [])
  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])
  const setMode = useCallback((mode: TimerMode) => dispatch({ type: 'SET_MODE', payload: mode }), [])

  const value: TimerContextType = {
    state,
    formattedTime: formatTime(state.timeLeft),
    progress: ((MODE_CONFIG[state.mode].duration - state.timeLeft) / MODE_CONFIG[state.mode].duration) * 100,
    start,
    pause,
    reset,
    setMode
  }

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>
}

export function useTimer() {
  const ctx = useContext(TimerContext)
  if (!ctx) throw new Error('useTimer must be used within a TimerProvider')
  return ctx
}
