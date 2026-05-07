import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './components/App'
import { TimerProvider } from './context/TimerContext'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TimerProvider>
      <App />
    </TimerProvider>
  </React.StrictMode>
)
