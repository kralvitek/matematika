// Vercel: deploy pomocí Vercel dashboardu (import repo) nebo Vercel CLI (vercel). Build: "npm run build", Output: "dist".
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

const root = createRoot(document.getElementById('root'))
root.render(<App />)
