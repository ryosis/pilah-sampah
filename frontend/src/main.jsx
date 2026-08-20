import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Font di-bundle lokal supaya aplikasi tetap tampil benar tanpa internet
import '@fontsource-variable/archivo'
import '@fontsource-variable/public-sans'
import '@fontsource-variable/azeret-mono'

import App from './App'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
