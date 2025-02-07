import { stringify } from "flatted";

const OriginalConsoleLog = window.console.log;
const OriginalConsoleError = window.console.error;
const OriginalConsoleWarn = window.console.warn;
const OriginalConsoleAssert = window.console.assert;
const OriginalConsoleTrace = window.console.trace;
const OriginalConsoleInfo = window.console.info;

function sendLog(type, args) {
  const clonedArgs = args.map((arg) => {
    try {
      return stringify(arg);
    } catch (error) {
      return `Error serializing argument: ${error.message}`;
    }
  });
  const tabURL = window.location.href;

  postMessage(
    {
      type,
      action: "consolingLogs",
      args: clonedArgs,
      tabURL,
    },
    "*"
  );
}

export function restoreConsole() {
  window.console.log = OriginalConsoleLog;
  window.console.error = OriginalConsoleError;
  window.console.warn = OriginalConsoleWarn;
  window.console.assert = OriginalConsoleAssert;
  window.console.trace = OriginalConsoleTrace;
  window.console.info = OriginalConsoleInfo;

  // Catch unhandled promise rejections
  window.removeEventListener("unhandledrejection", handleUnhandledError);
  window.removeEventListener("error", handleError);
  window.onerror = null;
}

export function startCapturingLogs() {
  console.log("startCapturingLogs");
  window.console.log = function (...args) {
    console.log("log", args);
    OriginalConsoleLog(...args);
    sendLog("logs", args);
  };

  window.console.error = function (...args) {
    OriginalConsoleError(...args);
    sendLog("errors", args);
  };

  window.console.warn = function (...args) {
    OriginalConsoleWarn(...args);
    sendLog("warns", args);
  };

  window.console.assert = function (...args) {
    OriginalConsoleAssert(...args);
    sendLog("asserts", args);
  };

  window.console.trace = function (...args) {
    OriginalConsoleTrace(...args);
    sendLog("traces", args);
  };

  window.console.info = function (...args) {
    OriginalConsoleInfo(...args);
    sendLog("infos", args);
  };

  window.onerror = function (...args) {
    sendLog("onErrors", args);
  };

  window.addEventListener("error", handleError);

  // Catch unhandled promise rejections
  window.addEventListener("unhandledrejection", handleUnhandledError);
}

function handleError(...args) {
  sendLog("jsError", args);
}

function handleUnhandledError(...args) {
  sendLog("unhandledPromiseRejection", args);
}
