const originalConsoleLog = console.log;
console.log = function (...args) {
  originalConsoleLog(...args);
  sendLog("logs", args);
};

const OriginalConsoleError = console.error;
console.error = function (...args) {
  OriginalConsoleError(...args);
  sendLog("errors", args);
};

const OriginalConsoleWarn = console.warn;
console.warn = function (...args) {
  OriginalConsoleWarn(...args);
  sendLog("warns", args);
};

function sendLog(type, args) {
  const clonedArgs = args.map((arg) => {
    try {
      return JSON.stringify(arg);
    } catch (error) {
      return `Error serializing argument: ${error.message}`;
    }
  });

  postMessage(
    {
      type,
      action: "consolingLogs",
      args: clonedArgs,
    },
    "*"
  );
}
