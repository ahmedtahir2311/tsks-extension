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
    {
      type: 'USER_ACTION',
      action: 'userActions',
      details: elementDetails,
    },
    '*'
  );
};

document.addEventListener('click', actionHandler, false);
document.addEventListener('dblclick', actionHandler, false);
document.addEventListener('keypress', actionHandler, false);
document.addEventListener('popstate', actionHandler, false);
