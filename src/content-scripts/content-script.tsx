import React from 'react';
import { createRoot } from 'react-dom/client';
import '../assets/injection-main.css';
import InjectedApp from '../injected-ui/app';

const injectScript = (file, node) => {
  const th = document.getElementsByTagName(node)[0];
  const s = document.createElement('script');
  s.setAttribute('type', 'module');
  s.setAttribute('src', file);
  th.appendChild(s);

  window.addEventListener('message', async (event) => {
 if (event.source === window && event.data.type) {
      try {
        if (chrome.runtime?.id) await chrome.runtime.sendMessage(event.data);
      } catch (error) {
        console.error('Error sending message:', error);
      }
    }
  });
  
};

(async () => {
  const rootElement = document.createElement('div');
  rootElement.id = 'cross-check-content-script';
  document.body.appendChild(rootElement);
  createRoot(document.getElementById('cross-check-content-script')).render(
    <React.StrictMode>
      <InjectedApp />
    </React.StrictMode>
  );
  injectScript(chrome.runtime.getURL('assets/inject.js'), 'body');
})();
