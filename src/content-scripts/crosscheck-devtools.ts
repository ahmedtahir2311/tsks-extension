import {
  startCapturingEvents,
  stopCapturingEvents,
} from "./scripts/capture-events";
import { restoreConsole, startCapturingLogs } from "./scripts/capture-logs";
import {
  restoreXHROpen,
  startCapturingNetworkRequests,
} from "./scripts/capture-network";

postMessage(
  {
    type: "SCRIPT_INJECTION",
    action: "scriptInjection",
  },
  "*"
);

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (event.data.type && event.data.type === "FROM_EXTENSION") {
    if (event.data.recordDevTools) {
      if (event.data.action === "stopDevtoolsCapture") {
        stopDevtoolsCapture();
      } else if (event.data.action === "startDevtoolsCapture") {
        startDevtoolsCapture();
      }
    }
  }
});

function startDevtoolsCapture() {
  console.log("devtools Recording ");
  startCapturingEvents();
  startCapturingLogs();
  postMessage(
    {
      type: "NETWORK_CAPTURING",
      action: "startListenerForNetworkRequest",
    },
    "*"
  );
  startCapturingNetworkRequests();
}

function stopDevtoolsCapture() {
  console.log("devtools Stopped");
  stopCapturingEvents();
  restoreConsole();
  postMessage(
    {
      type: "NETWORK_CAPTURING",
      action: "stopListenerForNetworkRequest",
    },
    "*"
  );
  restoreXHROpen();
}
