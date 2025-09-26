import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './web/login.css'
import './web/sign.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
