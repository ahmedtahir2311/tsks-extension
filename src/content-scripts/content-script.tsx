import React from 'react';
import { createRoot } from 'react-dom/client';
import '../assets/injection-main.css';
import InjectedApp from '../injected-ui/app';
import { checkForInjection } from '../common';
import { createLogger } from 'vite';

// This function injects a script into the page
const injectScript = (file, node) => {
  const th = document.getElementsByTagName(node)[0];
  const s = document.createElement('script');
  s.setAttribute('type', 'module');
  s.setAttribute('src', file);
  th.appendChild(s);

  // Listen for messages from the inject.js script
  window.addEventListener('message', async (event) => {
    //Do not Log any Console messages in this Function as it will the file loop and you can get Stuck Errors
    // Only accept messages from the same frame
    if (event.source === window && event.data.type) {
      // Ensure that the message sending is wrapped in a try-catch block
      try {
        // Relay the message to the background script
        if (chrome.runtime?.id) await chrome.runtime.sendMessage(event.data);
      } catch (error) {
        console.error('Error sending message:', error);
      }
    }
  });
  
  window.addEventListener("message", function(event) {
    if (event.source !== window) return;
    if (event.data && event.data.type === "FROM_OFFSCREEN") {
      // Forward the message to the background script
      console.log("listend in content script", event)
    }
  });
};


(async () => {
  const injection: { data?: Boolean } = await checkForInjection();
  console.log("injection====", injection);
  
  if (injection.data) {
    const rootElement = document.createElement('div');
    rootElement.id = 'cross-check-content-script';
    document.body.appendChild(rootElement);
    createRoot(document.getElementById('cross-check-content-script')).render(
      <React.StrictMode>
        <InjectedApp />
      </React.StrictMode>
    );
    injectScript(chrome.runtime.getURL('assets/inject.js'), 'body');
  }
})();
