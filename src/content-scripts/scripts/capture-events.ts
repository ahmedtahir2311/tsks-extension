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
    ...(event.type === 'keypress' ? { keyPressed: event.key } : {}),
  };

  postMessage(
    {
      type: 'USER_ACTION',
      action: 'userActions',
      details: {
        ...elementDetails,
        classNames:
          typeof elementDetails.classNames === 'string'
            ? elementDetails.classNames
            : '',
      },
    },
    '*'
  );
};

export function stopCapturingEvents() {
  document?.removeEventListener('click', actionHandler, false);
  document?.removeEventListener('dblclick', actionHandler, false);
  document?.removeEventListener('keypress', actionHandler, false);
}

export function startCapturingEvents() {
  document.addEventListener('click', actionHandler, false);
  document.addEventListener('dblclick', actionHandler, false);
  document.addEventListener('keypress', actionHandler, false);
}
