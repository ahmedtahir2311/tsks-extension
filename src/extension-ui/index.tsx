import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app';
import '../assets/extension-main.css';



createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <div className="extension-root">
      <App />
    </div>
  </React.StrictMode>
);
