/**
 *
 * Make 2 different content scripts. 1 for React app injected UI & 1 for devtools. Devtools in MAIN scope and UI in isolated scope.
 *
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { record } from 'rrweb';

import '../assets/injection-main.css';
import InjectedApp from '../injected-ui/index';

//@ts-ignore
window.crosscheckExtensionCSLoaded = true;

let stopFunction = null;

const contentScriptPort = chrome.runtime.connect({ name: 'devtools' });

const injectScript = (file, node, cb) => {
  const scriptId = 'inject-script-id';
  if (document.getElementById(scriptId)) {
    cb();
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
    if (
      event.source === window &&
      event.data.type &&
      event.data.type !== 'FROM_EXTENSION'
    ) {
      try {
        contentScriptPort.postMessage(event.data);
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

  const style = document.createElement('style');
  style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Public+Sans:wght@100;200;300;400;500;600;700;800;900&display=swap');
  
      * {
        font-family: 'Public Sans', sans-serif !important;
      }
      :host {
        --toastify-color-light: #fff;
        --toastify-color-dark: #121212;
        --toastify-color-info: #3498db;
        --toastify-color-success: #07bc0c;
        --toastify-color-warning: #f1c40f;
        --toastify-color-error: #e74c3c;
        --toastify-color-transparent: rgba(255, 255, 255, 0.7);
        --toastify-icon-color-info: var(--toastify-color-info);
        --toastify-icon-color-success: var(--toastify-color-success);
        --toastify-icon-color-warning: var(--toastify-color-warning);
        --toastify-icon-color-error: var(--toastify-color-error);
        --toastify-toast-width: 320px;
        --toastify-toast-offset: 16px;
        --toastify-toast-top: max(
          var(--toastify-toast-offset),
          env(safe-area-inset-top)
        );
        --toastify-toast-right: max(
          var(--toastify-toast-offset),
          env(safe-area-inset-right)
        );
        --toastify-toast-left: max(
          var(--toastify-toast-offset),
          env(safe-area-inset-left)
        );
        --toastify-toast-bottom: max(
          var(--toastify-toast-offset),
          env(safe-area-inset-bottom)
        );
        --toastify-toast-background: #fff;
        --toastify-toast-min-height: 64px;
        --toastify-toast-max-height: 800px;
        --toastify-toast-bd-radius: 6px;
        --toastify-font-family: sans-serif;
        --toastify-z-index: 9999;
        --toastify-text-color-light: #757575;
        --toastify-text-color-dark: #fff;
        --toastify-text-color-info: #fff;
        --toastify-text-color-success: #fff;
        --toastify-text-color-warning: #fff;
        --toastify-text-color-error: #fff;
        --toastify-spinner-color: #616161;
        --toastify-spinner-color-empty-area: #e0e0e0;
        --toastify-color-progress-light: linear-gradient(
          to right,
          #4cd964,
          #5ac8fa,
          #007aff,
          #34aadc,
          #5856d6,
          #ff2d55
        );
        --toastify-color-progress-dark: #bb86fc;
        --toastify-color-progress-info: var(--toastify-color-info);
        --toastify-color-progress-success: var(--toastify-color-success);
        --toastify-color-progress-warning: var(--toastify-color-warning);
        --toastify-color-progress-error: var(--toastify-color-error);
        --toastify-color-progress-bgo: 0.2;
      }
      
     
    `;
  rootElement.appendChild(style);

  chrome.runtime.sendMessage({ action: 'getSettingData' }, function (response) {
    const currentDomain = window.location.hostname;

    if (
      response.data.instantReplay &&
      response.data.alwaysEnableUrls.find((url) => url.includes(currentDomain))
    ) {
      handleReplayRecording();
    }
  });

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
          {
            type: 'FROM_EXTENSION',
            action: message.action,
            recordDevTools: message.recordDevTools,
          },
          '*'
        );
      }
    );
  } else if (message.action === 'stopDevtoolsCapture') {
    window.postMessage(
      {
        type: 'FROM_EXTENSION',
        action: message.action,
        recordDevTools: message.recordDevTools,
      },
      '*'
    );
  } else if (message.action === 'instantRecording') {
    checkForInstantRecording();
  }
});

const handleReplayRecording = () => {
  stopFunction = record({
    emit: (event) => {
      contentScriptPort.postMessage({
        action: 'recordInstantReplayEvent',
        event,
      });
    },
    blockClass: 'rr-block',
    maskInputOptions: {
      password: true,
    },
  });
};

const handleStopReplayRecording = () => {
  stopFunction && stopFunction();
  stopFunction = null;
};

const checkForInstantRecording = () => {
  chrome.runtime.sendMessage({ action: 'getSettingData' }, function (response) {
    const currentDomain = window.location.hostname;

    if (
      response?.data?.instantReplay &&
      response?.data?.alwaysEnableUrls.find((url) =>
        url.includes(currentDomain)
      )
    ) {
      !stopFunction && handleReplayRecording();
    } else if (
      !response?.data?.instantReplay ||
      !response?.data?.alwaysEnableUrls.find((url) =>
        url.includes(currentDomain)
      )
    ) {
      stopFunction && handleStopReplayRecording();
    }
  });
};
