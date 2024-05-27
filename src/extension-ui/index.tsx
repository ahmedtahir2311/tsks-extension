import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter as Router } from 'react-router-dom';

import App from './app';

import '../assets/extension-main.css';
import style from './extension-menu.module.scss';

createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <div className="extension-root">
      <div className={style.body}>
        <Router>
          <App />
        </Router>
      </div>
    </div>
  </React.StrictMode>
);
