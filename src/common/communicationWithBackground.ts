const fallBackCallBack = (res) => {
  console.log("This is the Responce I get from backend", res);
};

const sendMessageToBackground = (
  type,
  callBack = fallBackCallBack,
  data?: any
) => {
  chrome.runtime.sendMessage({ type, data }, callBack);
};

export { sendMessageToBackground };
