import React from "react";
import "../assets/tailwind.css";
import { createRoot } from "react-dom/client";
import InjectedApp from "../injected-ui";

function injectScript(file, node) {
  try {
    const th = document.getElementsByTagName(node)[0];
    const s = document.createElement("script");
    s.setAttribute("type", "module");
    s.setAttribute("src", file);
    th.appendChild(s);
    console.log("injection File SuccessFully Inserted");
  } catch (e) {
    console.error("Injection File Error: " + e.message);
  }
}

injectScript(chrome.runtime.getURL("assets/inject.ts.js"), "body");
const index = document.createElement("div");
index.id = "cross-check-content-script";
document.body.appendChild(index);

createRoot(
  document.getElementById("cross-check-content-script") as HTMLElement
).render(
  // <React.StrictMode>
  <InjectedApp />
  // </React.StrictMode>
);

// Listen for messages from the inject.js script
window.addEventListener("message", async (event) => {
  //Do not Log any Console messages in this Function as it will the file loop and you can get Stuck Errors
  // console.log(event);
  // Only accept messages from the same frame
  if (event.source === window && event.data.type) {
    // Ensure that the message sending is wrapped in a try-catch block
    try {
      // Relay the message to the background script
      await chrome.runtime.sendMessage(event.data);
    } catch (error) {
      console.error("Error sending message:", error);
    }
  }
});
