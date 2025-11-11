import React from 'react';
import { createRoot } from 'react-dom/client';

import InjectedApp from './index';

const shadowHost = document.createElement('div');
shadowHost.id = 'crosscheck-ext';
document.body.appendChild(shadowHost);

if (!shadowHost.shadowRoot) {
  shadowHost.attachShadow({ mode: 'open' });
}

const rootElement = shadowHost.shadowRoot;

const style = document.createElement('style');
style.textContent = `
      * {
        font-family: 'Public Sans', sans-serif !important;
      }
    `;
rootElement.appendChild(style);

createRoot(rootElement).render(
  <React.StrictMode>
    <InjectedApp />
  </React.StrictMode>
);

// @ts-ignore
window.crosscheckUIInjectedCSLoaded = true;
