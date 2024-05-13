let typed = "";

function debounce(func, delay) {
  let timerId;

  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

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
    ...(event.type === "keypress" ? { keyPressed: event.textTyped } : {}),
  };

  postMessage(
    {
      type: "USER_ACTION",
      action: "userActions",
      details: {
        ...elementDetails,
        classNames:
          typeof elementDetails.classNames === "string"
            ? elementDetails.classNames
            : "",
      },
    },
    "*"
  );
};

// Create a debounced version of typedDebounce
const debouncedTypedDebounce = debounce((e, typed) => {
  e.textTyped = typed;
  actionHandler(e);
  typed = "";
}, 3000);

const typedDebounce = (e) => {
  typed += e.key;
  debouncedTypedDebounce(e, typed);
};

export function stopCapturingEvents() {
  document?.removeEventListener("click", actionHandler, false);
  document?.removeEventListener("dblclick", actionHandler, false);
  document?.removeEventListener("keypress", typedDebounce, false);
  // window.removeEventListener("urlchangeevent", urlChangeEvent);
}

export function startCapturingEvents() {
  document.addEventListener("click", actionHandler, false);
  document.addEventListener("dblclick", actionHandler, false);
  document.addEventListener("keypress", typedDebounce, false);
  // window.addEventListener("urlchangeevent", urlChangeEvent);
}
