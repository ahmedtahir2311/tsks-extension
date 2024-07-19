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
  event?.stopImmediatePropagation();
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

// function listenURLChange(url: any) {
//   const event = {
//     stopImmediatePropagation: () => {},
//     // @ts-ignore
//     type: "navigate",
//     url,
//     tabTitle: window.document.title,
//     target: {
//       tagName: "",
//       id: "",
//       className: "",
//     },
//     timeStamp: new Date().getTime(),
//   };

//   // actionHandler(event);
// }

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
    urlIntervalId = setInterval(checkURL, 60);
  }
}
