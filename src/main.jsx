import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ConfigProvider theme={{ token: { fontFamily: '"Inter", sans-serif' } }}>
        <App />
      </ConfigProvider>
    </BrowserRouter>
  </StrictMode>,
)
