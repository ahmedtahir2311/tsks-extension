// ALl scripts or functions to be used for both extension and injected scripts etc
//all the functions that send Data from ExtensionUI to MainWindowTab would be written here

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

const axios = {
  get: (url, body?: {}) => {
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

const getDeviceInfo = async () => {
  const resp = await axios.get("getDeviceInfo");
  console.log({ resp });
};

const showModalByType = async (type) => {
  const resp = await axios.get("showModalByType", { type });
  console.log({ resp });
};

export { showModal, getDeviceInfo };
