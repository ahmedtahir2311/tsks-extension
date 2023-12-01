export function allScripts() {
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
  // const OriginalConsoleError = console.error;
  // console.error = function (...args) {
  //   OriginalConsoleError(...args);
  //   postMessage({ type: "CONSOLE_ERROR", args }, "*");
  // };
  // const OriginalConsoleWarn = console.warn;
  // console.warn = function (...args) {
  //   OriginalConsoleWarn(...args);
  //   postMessage({ type: "CONSOLE_WARN", args }, "*");
  // };

  // const originalXHROpen = window.XMLHttpRequest.prototype.open;
  // window.XMLHttpRequest.prototype.open = function (method, url) {
  //   this.addEventListener("load", function () {
  //     window.postMessage(
  //       {
  //         type: "RESPONSE_TEXT",
  //         url: url,
  //         responseText: JSON.parse(this.responseText),
  //         method: "XMLHttpRequest",
  //       },
  //       "*"
  //     );
  //   });
  //   return originalXHROpen.apply(this, arguments);
  // };

  // const actionHandler = (event) => {
  //   const targetElement = event.target;
  //   let elementDetails = {
  //     // @ts-ignore
  //     tagName: targetElement.tagName,
  //     // @ts-ignore
  //     id: targetElement.id,
  //     // @ts-ignore
  //     classNames: targetElement.className,
  //     timeStamp: event.timeStamp,
  //   };

  //   window.postMessage(
  //     { type: "USER_ACTION", action: "click", details: elementDetails },
  //     "*"
  //   );
  // };

  // document.addEventListener("click", actionHandler, false);
}
