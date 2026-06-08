import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { SpectrumBrowser } from 'spectrum-browser-sdk'
// import { SpectrumBrowser } from '../../../../SDKs/sdk-browser/src/index'


// 🚀 Inicializar o SDK Browser com as credenciais do projeto
SpectrumBrowser.init({
  apiKey: import.meta.env.VITE_SPECTRUM_API_KEY,
  serviceName: import.meta.env.VITE_SPECTRUM_SERVICE_NAME
})

console.log('✅ Spectrum Browser inicializado para testes RUM')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
