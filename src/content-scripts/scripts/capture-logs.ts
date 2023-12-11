const originalConsoleLog = console.log;
console.log = function (...args) {
  originalConsoleLog(...args);
  sendLog('CONSOLE_LOG', args);
};

const OriginalConsoleError = console.error;
console.error = function (...args) {
  OriginalConsoleError(...args);
  sendLog('CONSOLE_ERROR', args);
};

const OriginalConsoleWarn = console.warn;
console.warn = function (...args) {
  OriginalConsoleWarn(...args);
  sendLog('CONSOLE_WARN', args);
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
      action: 'consolingLogs',
      args: clonedArgs,
    },
    '*'
  );
}
