export function injectContentScript(tabId) {
  //   // Load the entire content-script.tsx file into the webpage

  chrome.scripting
    .executeScript({
      target: { tabId },
      func: () => {
        if (!document.getElementById("cross-check-content-script")) {
          const rootElement = document.createElement("div");
          rootElement.id = "cross-check-content-script";
          document.body.appendChild(rootElement);
        }
      },
      args: [tabId], // Pass the tab.id to the function
    })
    .then((res) => {
      console.log("script injected");
    })
    .catch((error) => {
      console.log("script injected failed", error);
    });

  //   // Listen for messages from the inject.js script
  //   // window.addEventListener("message", async (event) => {
  //   //   // Do not log any Console messages in this Function as it will the file loop and you can get Stuck Errors
  //   //   // Only accept messages from the same frame
  //   //   if (event.source === window && event.data.type) {
  //   //     // Ensure that the message sending is wrapped in a try-catch block
  //   //     try {
  //   //       // Relay the message to the background script
  //   //       await chrome.runtime.sendMessage(event.data);
  //   //     } catch (error) {
  //   //       console.error("Error sending message:", error);
  //   //     }
  //   //   }
  //   // });
}

// content-script.js

// Function to inject React and your React components

// Call the injectReact function
// export function injectContentScript(tabId) {
//   // Create script elements for React and ReactDOM
//   const reactScript = document.createElement("script");
//   reactScript.src = "https://unpkg.com/react@17/umd/react.development.js";
//   document.head.appendChild(reactScript);

//   const reactDomScript = document.createElement("script");
//   reactDomScript.src =
//     "https://unpkg.com/react-dom@17/umd/react-dom.development.js";
//   document.head.appendChild(reactDomScript);

//   // Wait for React and ReactDOM to load
//   Promise.all([
//     new Promise((resolve) => (reactScript.onload = resolve)),
//     new Promise((resolve) => (reactDomScript.onload = resolve)),
//   ]).then(() => {
//     // Inject your React component logic
//     const rootElement = document.createElement("div");
//     rootElement.id = "cross-check-content-script";
//     document.body.appendChild(rootElement);

//     const appScript = document.createElement("script");
//     appScript.textContent = `
//       const rootElement = document.getElementById("cross-check-content-script");
//       const { createRoot } = window.ReactDOM;
//       const { StrictMode } = window.React;

//       createRoot(rootElement).render(
//         StrictMode(
//           // Your React component logic here
//         )
//       );
//     `;
//     document.body.appendChild(appScript);
//   });
// }
