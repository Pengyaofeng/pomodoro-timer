import React from 'react'
import Timer from './Timer'
import Controls from './Controls'
import ModeSelector from './ModeSelector'
import { useTimer } from '../context/TimerContext'

export default function App() {
  const { state } = useTimer()

  return (
    <div className={`app ${state.mode}`}>
      <div className="titlebar">
        <div className="titlebar-drag">
          <span className="app-title">番茄钟</span>
        </div>
        <div className="titlebar-buttons">
          <button className="titlebar-btn minimize" onClick={() => window.electronAPI?.minimizeWindow()}>─</button>
          <button className="titlebar-btn close" onClick={() => window.electronAPI?.closeWindow()}>×</button>
        </div>
      </div>

      <ModeSelector />
      <Timer />
      <Controls />

      <div className="footer">
        <span className="footer-text">专注 25 分钟，休息 5 分钟</span>
      </div>
    </div>
  )
}
