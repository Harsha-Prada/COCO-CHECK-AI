import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

/**
 * React Entry Point
 * * This file bootstraps the React application by:
 * 1. Finding the 'root' element in index.html.
 * 2. Injecting the App component.
 * 3. Applying global Tailwind styles via index.css.
 */

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)