const originalConsoleLog = console.log;
const OriginalConsoleError = console.error;
const OriginalConsoleWarn = console.warn;

function sendLog(type, args) {
  const clonedArgs = args.map((arg) => {
    try {
      return JSON.stringify(arg);
    } catch (error) {
      return `Error serializing argument: ${error.message}`;
    }
  });

  console.info('nice nicce nice', clonedArgs);
  postMessage(
    {
      type,
      action: 'consolingLogs',
      args: clonedArgs,
    },
    '*'
  );
}

export function restoreConsole() {
  console.log = originalConsoleLog;
  console.error = OriginalConsoleError;
  console.warn = OriginalConsoleWarn;
}

export function startCapturingLogs() {
  console.log = function (...args) {
    originalConsoleLog(...args);
    sendLog('logs', args);
  };

  console.error = function (...args) {
    OriginalConsoleError(...args);
    sendLog('errors', args);
  };

  console.warn = function (...args) {
    OriginalConsoleWarn(...args);
    sendLog('warns', args);
  };
}
