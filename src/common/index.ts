// ALl scripts or functions to be used for both extension and injected scripts etc
//all the functions that send Data from ExtensionUI to MainWindowTab would be written here
import { record } from 'rrweb';

import {
  getGeolocationDetails,
  getScreenDimensions,
  getPersonalInformation
} from '../background/helper-functions';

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
  const personalData = await getPersonalInformation()
  const resp: any = await query.get('getAllDataFromModal');
  const responseData = {
    ...resp.data,
    screenDimension,
    geoLocation,
    personalData
  };
  return responseData;
};


const showModalByType = async (type) => {
  const resp = await query.post('showModalByType', { type });
  // return resp;
};

const sendInstantRecordEvent = async (data) => {
  const resp = await query.post('sendInstantRecordEvent', data);
  return resp;
};

const getConsolesByType = async (type) => {
  const resp = await query.post('getConsolesByType', { type });
  return resp;
};

const getUserActions = async (type) => {
  const resp = await query.post('getUserActions', { type });
  return resp;
};
const getNetworkRequestByType = async (type) => {
  const resp = await query.post('getNetworkRequestByType', { type });
  return resp;
};
const sendSettingData = async (data) => {
  const resp = await query.post('sendSettingData', { ...data });

  return resp;
};
const getSettingData = async () => {
  const resp = await query.get('getSettingData');
  return resp;
};
const checkForInjection = async () => {
  const resp = await query.get('checkForInjection');
  return resp;
};

const checkChecks = async (body) => {
  const resp = await query.post('checkChecks', body);
  return { resp };
};

export {
  checkChecks,
  showModalByType,
  getAllDataFromModal,
  sendInstantRecordEvent,
  getConsolesByType,
  getUserActions,
  getNetworkRequestByType,
  sendSettingData,
  getSettingData,
  checkForInjection,
};
