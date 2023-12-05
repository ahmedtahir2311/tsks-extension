postMessage({ type: "SCRIPT_INJECTION", action: "scriptInjection" }, "*");

const originalConsoleLog = console.log;
console.log = function (...args) {
  originalConsoleLog(...args);
  // Convert args to a format that can be safely cloned
  const clonedArgs = args.map((arg) => {
    try {
      // Use JSON.stringify to serialize the argument
      return JSON.stringify(arg);
    } catch (error) {
      // If serialization fails, handle the error
      return `Error serializing argument: ${error.message}`;
    }
  });
  // Send the clonedArgs to the background script
  postMessage(
    { type: "CONSOLE_LOG", action: "consolingLogs", args: clonedArgs },
    "*"
  );
};
const OriginalConsoleError = console.error;
console.error = function (...args) {
  OriginalConsoleError(...args);
  // Convert args to a format that can be safely cloned
  const clonedArgs = args.map((arg) => {
    try {
      // Use JSON.stringify to serialize the argument
      return JSON.stringify(arg);
    } catch (error) {
      // If serialization fails, handle the error
      return `Error serializing argument: ${error.message}`;
    }
  });
  // Send the clonedArgs to the background script
  postMessage(
    { type: "CONSOLE_ERROR", action: "consolingErrors", args: clonedArgs },
    "*"
  );
};

const OriginalConsoleWarn = console.warn;
console.warn = function (...args) {
  OriginalConsoleError(...args);
  // Convert args to a format that can be safely cloned
  const clonedArgs = args.map((arg) => {
    try {
      // Use JSON.stringify to serialize the argument
      return JSON.stringify(arg);
    } catch (error) {
      // If serialization fails, handle the error
      return `Error serializing argument: ${error.message}`;
    }
  });
  // Send the clonedArgs to the background script
  postMessage(
    { type: "CONSOLE_WARN", action: "consolingWarns", args: clonedArgs },
    "*"
  );
};

const originalXHROpen = window.XMLHttpRequest.prototype.open;
window.XMLHttpRequest.prototype.open = function (method, url, ...args) {
  this.addEventListener("load", function () {
    postMessage(
      {
        type: "RESPONSE_TEXT",
        action: "receivingResponseBody",
        url: url,
        responseText: JSON.parse(this.responseText),
        method,
      },
      "*"
    );
  });
  return originalXHROpen.apply(this, arguments);
};

const actionHandler = (event) => {
  event.stopImmediatePropagation();
  const targetElement = event.target;
  let elementDetails = {
    // @ts-ignore
    event: event.type,
    tagName: targetElement.tagName,
    // @ts-ignore
    id: targetElement.id,
    // @ts-ignore
    classNames: targetElement.className,
    timeStamp: event.timeStamp,
  };
  postMessage(
    { type: "USER_ACTION", action: "userActions", details: elementDetails },
    "*"
  );
};

document.addEventListener("click", actionHandler, false);
document.addEventListener("dblclick", actionHandler, false);
document.addEventListener("keypress", actionHandler, false);
document.addEventListener("popstate ", actionHandler, false);
