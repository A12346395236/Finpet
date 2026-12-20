import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import { PetProvider } from './data/store'
import './styles.css'
import './platform.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><PetProvider><App /></PetProvider></BrowserRouter></React.StrictMode>,
)
