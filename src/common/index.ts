// ALl scripts or functions to be used for both extension and injected scripts etc
//all the functions that send Data from ExtensionUI to MainWindowTab would be written here

import {
  getGeolocationDetails,
  getScreenDimensions,
} from "../background/helper-functions";

const showModal = () => {
  // Get the active tab to send the message to the content script (injected UI)
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    const activeTab = tabs[0];
    // Send a message to the content script (injected UI)
    chrome.tabs.sendMessage(
      activeTab.id,
      { action: "SHOW_MODAL" },
      function (response) {
        console.log(response);
      }
    );
  });
};

const query = {
  get: (url) => {
    return callBackgroundService(url);
  },
  post: (url, body) => {
    return callBackgroundService(url, body);
  },
};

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

const callBackgroundService = async (url, body?: {}) => {
  return sendMessageToBackground({ action: url, data: body });
};

const getAllDataFromModal = async () => {
  const screenDimension = getScreenDimensions();
  const geoLocation = await getGeolocationDetails();

  const resp: any = await query.post("getAllDataFromModal", { navigator });
  const responseData = {
    ...resp.data,
    screenDimension,
    geoLocation,
  };
  return responseData;
};

const showModalByType = async (type) => {
  const resp = await query.post("showModalByType", { type });
};

export { showModalByType, getAllDataFromModal };
