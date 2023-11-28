import React from 'react';
import '../assets/tailwind.css';

import { createRoot } from 'react-dom/client';

import App from './app';

createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
