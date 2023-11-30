const universalCallBack = (res) => {
  console.log(res);
};

const sendMessageToBackground = (
  type,
  data?: any,
  callBack = universalCallBack
) => {
  console.log("I am here ");
  chrome.runtime.sendMessage({ type, data }, callBack);
};

export { sendMessageToBackground };
