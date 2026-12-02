import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext';
import { StudioProvider } from './context/StudioContext';
import { SiteContentProvider } from './context/SiteContentContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <StudioProvider>
          <SiteContentProvider>
            <App />
          </SiteContentProvider>
        </StudioProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
