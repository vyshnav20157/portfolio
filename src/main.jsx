import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// No StrictMode: its double mount would build the WebGL scene twice in dev.
createRoot(document.getElementById('root')).render(<App />)
