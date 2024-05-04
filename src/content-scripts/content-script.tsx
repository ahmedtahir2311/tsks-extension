import React from 'react';
import { record } from 'rrweb';
import { createRoot } from 'react-dom/client';
import '../assets/injection-main.css';
import InjectedApp from '../injected-ui/index';

window.crosscheckExtensionCSLoaded = true;

console.info(
  'Crosscheck Devtools is capturing all logs, and network requests! when you start recording'
);

const injectScript = (file, node, cb) => {
  const scriptId = 'inject-script-id'; // Unique ID for the script element
  if (document.getElementById(scriptId)) {
    cb(); // Call callback immediately if already injected
    return;
  }
  const th = document.getElementsByTagName(node)[0];
  const s = document.createElement('script');
  s.id = scriptId;
  s.setAttribute('type', 'module');
  s.setAttribute('src', file);

  s.onload = cb;

  th.appendChild(s);

  window.addEventListener('message', async (event) => {
    if (event.source === window && event.data.type) {
      try {
        if (chrome.runtime?.id) await chrome.runtime.sendMessage(event.data);
      } catch (error) {}
    }
  });
};

(async () => {
  const shadowHost = document.createElement('crosscheck-ext');
  document.body.appendChild(shadowHost);

  if (!shadowHost.shadowRoot) {
    shadowHost.attachShadow({ mode: 'open' });
  }

  const rootElement = shadowHost.shadowRoot;

  // const rootElement = document.createElement("div");
  // rootElement.id = "cross-check-content-script";
  // document.body.appendChild(rootElement);
  // chrome.runtime.sendMessage({ action: "getSettingData" }, function (response) {
  //   const currentDomain = window.location.hostname;
  //   if (
  //     response.data.alwaysEnableUrls.find((url) => url.includes(currentDomain))
  //   )
  //     handleReplayRecording();
  // });

  const style = document.createElement('style');
  style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Public+Sans:wght@100;200;300;400;500;600;700;800;900&display=swap');
  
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
})();

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startDevtoolsCapture') {
    injectScript(
      chrome.runtime.getURL('assets/crosscheck-devtools.js'),
      'body',
      () => {
        window.postMessage(
          { type: 'FROM_EXTENSION', action: message.action },
          '*'
        );
      }
    );
  } else if (message.action === 'stopDevtoolsCapture') {
    window.postMessage({ type: 'FROM_EXTENSION', action: message.action }, '*');
  }
});

// const handleReplayRecording = () => {
//   record({
//     emit: (event) => {
//       chrome.runtime.sendMessage({
//         action: "recordInstantReplayEvent",
//         event,
//       });
//     },
//     ignoreClass: "cross-check-content-script",
//   });
// };
