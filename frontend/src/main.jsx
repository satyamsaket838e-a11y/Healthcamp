import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import './index.css'
import App from './App.jsx'

// Set global Axios base URL strictly from environment variables (single source of truth)
axios.defaults.baseURL = import.meta.env.VITE_API_URL;
// axios.defaults.withCredentials = true; // Uncomment if using cookies

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
