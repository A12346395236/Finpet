import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import { PetProvider } from './data/store'
import { ToastProvider } from './components/Interactions'
import './styles.css'
import './platform.css'
import './advanced.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><ToastProvider><PetProvider><App /></PetProvider></ToastProvider></BrowserRouter></React.StrictMode>,
)
