let typed = "";
let urlIntervalId;

let lastUrl;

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
  const targetElement = event.target;

  const id =
    targetElement.id === "crosscheck-ext"
      ? "video-annotation"
      : targetElement.id;

  let elementDetails = {
    event: event.type,
    tagName: targetElement.tagName,
    id: id,
    classNames: targetElement.className,
    timeStamp: event.timeStamp,
    ...(event.type === "keypress"
      ? (() => {
          typed += event.key;
          debouncedTypedDebounce(event, typed);
          return { keyPressed: typed };
        })()
      : {}),
    ...(event.type === "navigate"
      ? { navigateTo: event.url, tabTitle: event.tabTitle }
      : {}),
  };
  const tabURL = window.location.href;

  postMessage(
    {
      type: "USER_ACTION",
      action: "userActions",

      details: {
        ...elementDetails,
        tabURL,
        classNames:
          typeof elementDetails?.classNames === "string"
            ? elementDetails?.classNames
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
}, 1000);

const typedDebounce = (e) => {
  typed += e.key;
  debouncedTypedDebounce(e, typed);
};

function checkURL() {
  let currUrl = window.location.href;
  if (currUrl !== lastUrl) {
    const tabTitle = window.document.title;
    postMessage(
      {
        type: "USER_ACTION",
        action: "userActions",

        details: {
          event: "navigate",
          tabURL: currUrl,
          navigateTo: currUrl,
          tabTitle: tabTitle,
          classNames: "",
        },
      },
      "*"
    );
    lastUrl = currUrl;
  }
}

export function stopCapturingEvents() {
  document?.removeEventListener("click", actionHandler, false);
  document?.removeEventListener("dblclick", actionHandler, false);
  document?.removeEventListener("keypress", typedDebounce, false);
  if (urlIntervalId) {
    clearInterval(urlIntervalId);
    urlIntervalId = null;
  }
}

export function startCapturingEvents() {
  document.addEventListener("click", actionHandler, false);
  document.addEventListener("dblclick", actionHandler, false);
  document.addEventListener("keypress", typedDebounce, false);
  if (!urlIntervalId) {
    urlIntervalId = setInterval(checkURL, 1000);
  }
}
