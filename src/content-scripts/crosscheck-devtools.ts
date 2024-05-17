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
    console.log(event.data);
    if (event.data.recordDevTools) {
      if (event.data.action === "stopDevtoolsCapture") {
        stopDevtoolsCapture();
        console.info(
          "Crosscheck Devtools is Stopped Capturing all logs, and network requests! when you stop recording"
        );
      } else if (event.data.action === "startDevtoolsCapture") {
        console.info(
          "Crosscheck Devtools is capturing all logs, and network requests! when you start recording"
        );
        startDevtoolsCapture();
      }
    }
  }
});

function startDevtoolsCapture() {
  startCapturingEvents();
  startCapturingLogs();
  startCapturingNetworkRequests();
}

function stopDevtoolsCapture() {
  stopCapturingEvents();
  restoreConsole();
  restoreXHROpen();
}
