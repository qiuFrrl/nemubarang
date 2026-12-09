import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import App from './App';
import './index.css';
import { Analytics } from '@vercel/analytics/react'

// ambil elemen root dari index.html untuk merender aplikasi React
const rootElement = document.getElementById('root');

// render komponen utama dengan pembungkus ErrorBoundary, Router, dan AuthProvider
createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <App />
          <Analytics />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);

