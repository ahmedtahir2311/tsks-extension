// ALl scripts or functions to be used for both extension and injected scripts etc
//all the functions that send Data from ExtensionUI to MainWindowTab would be written here

import {
  getGeolocationDetails,
  getScreenDimensions,
} from "../background/helper-functions";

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
    if (chrome.runtime?.id)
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
  const responseData = {
    screenDimension,
    geoLocation,
  };
  return responseData;
};

const showModalByType = async (type, enableAudio = null) => {
  const resp = await query.post("showModalByType", { type, enableAudio });
  return resp;
};

const screenshotAction = async (data) => {
  const resp = await query.post("screenshotAction", { ...data });
  return resp;
};

const toggleRecording = async () => {
  const resp = await query.get("toggleRecording");
  return resp;
};

const toggleAudioMic = async () => {
  const resp = await query.get("toggleAudioMic");
  return resp;
};

const sendSettingData = async (data) => {
  const resp = await query.post("sendSettingData", { ...data });

  return resp;
};
const getSettingData = async () => {
  const resp = await query.get("getSettingData");
  return resp;
};

const checkChecks = async (body) => {
  const resp = await query.post("checkChecks", body);
  return { resp };
};
const showIframe = async (body) => {
  const resp = await query.post("showIframe", body);
  return { resp };
};
const showPage = async (body) => {
  const resp = await query.post("showPage", body);
  return { resp };
};
const showRedirectionPage = async () => {
  const resp = await query.get("showRedirectionPage");
  return resp;
};

const getStoreData = async (type) => {
  const resp = await query.get("getStoreData");
  return type ? (resp as any).data[type] : (resp as any).data || {};
};
const setStoreData = async (body) => {
  const resp = await query.post("setStoreData", body);
  return resp;
};

export {
  checkChecks,
  showModalByType,
  getAllDataFromModal,
  sendSettingData,
  getSettingData,
  toggleRecording,
  screenshotAction,
  toggleAudioMic,
  showIframe,
  getStoreData,
  setStoreData,
  showPage,
  showRedirectionPage,
};
