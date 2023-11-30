function sendMessageToBackground(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(response);
      }
    });
  });
}

const callBackgroundService = async (url) => {
  return sendMessageToBackground({ action: url });
};

export const getDeviceInfo = async () => {
  const resp = await axios.get('getDeviceInfo');
  console.log(resp);
};

const axios = {
  get: (url) => {
    return callBackgroundService(url);
  },
};
