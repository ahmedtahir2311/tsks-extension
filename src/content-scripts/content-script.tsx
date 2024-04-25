import React from "react";
import { createRoot } from "react-dom/client";
import "../assets/injection-main.css";
import InjectedApp from "../injected-ui/index";

console.info(
  "Crosscheck Devtools is capturing all logs, and network requests! when you start recording"
);

const injectScript = (file, node, cb) => {
  const scriptId = "inject-script-id"; // Unique ID for the script element
  if (document.getElementById(scriptId)) {
    cb(); // Call callback immediately if already injected
    return;
  }
  const th = document.getElementsByTagName(node)[0];
  const s = document.createElement("script");
  s.id = scriptId;
  s.setAttribute("type", "module");
  s.setAttribute("src", file);

  s.onload = cb;

  th.appendChild(s);

  window.addEventListener("message", async (event) => {
    if (event.source === window && event.data.type) {
      try {
        if (chrome.runtime?.id) await chrome.runtime.sendMessage(event.data);
      } catch (error) {}
    }
  });
};

// (async () => {
//   const rootElement = document.createElement('div');
//   rootElement.id = 'cross-check-content-script';
//   document.body.appendChild(rootElement);
//   createRoot(document.getElementById('cross-check-content-script')).render(
//     <React.StrictMode>
//       <InjectedApp />
//     </React.StrictMode>
//   );
// })();

let iframe = null;
function injectIframe() {
  iframe = document.createElement("iframe");
  iframe.id = "cross-check-devTools";
  iframe.style.display = "none";
  iframe.style.position = "fixed";
  iframe.style.top = "50%";
  iframe.style.left = "50%";
  iframe.style.transform = "translate(-50%, -50%)";
  iframe.style.height = "100vh";
  iframe.style.width = "100vw";
  iframe.style.border = "0";
  iframe.style.zIndex = "10000";
  iframe.style.colorScheme = "auto";
  iframe.style.background = "transparent"; // Set iframe background to transparent
  (iframe as any).allowTransparency = "true"; // Ensure older browsers handle transparency
  iframe.style.backgroundColor = "#00000050";
  iframe.style.pointerEvents = "none";

  iframe.src = chrome.runtime.getURL("index.html") + "#/injected-ui"; // for HashRouter

  document.body.appendChild(iframe);
}

function iframeToggle(toggle) {
  if (iframe && toggle) {
    iframe.style.display = "block";
    iframe.style.pointerEvents = "all";
  } else if (iframe && !toggle) {
    iframe.style.display = "none";
    iframe.style.pointerEvents = "none";
  }
}

if (!(window as any).frameInjected) {
  injectIframe();
  (window as any).frameInjected = true;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "iframe") {
    iframeToggle(message.showIframe);
  }
  console.log(message);
  if (message.action === "showIframeAndReroute") {
    iframe.src = chrome.runtime.getURL("index.html") + `#${message.route}`;

    console.log(message.route);
    iframeToggle(message.showIframe);
  }

  if (message.action === "startDevtoolsCapture") {
    injectScript(
      chrome.runtime.getURL("assets/crosscheck-devtools.js"),
      "body",
      () => {
        window.postMessage(
          { type: "FROM_EXTENSION", action: message.action },
          "*"
        );
      }
    );
  } else if (message.action === "stopDevtoolsCapture") {
    window.postMessage({ type: "FROM_EXTENSION", action: message.action }, "*");
  }
});
