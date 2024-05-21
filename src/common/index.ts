// ALl scripts or functions to be used for both extension and injected scripts etc
//all the functions that send Data from ExtensionUI to MainWindowTab would be written here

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

const showModalByType = async (type, enableAudio = null) => {
  const resp = await query.post("showModalByType", { type, enableAudio });
  return resp;
};

const showInstantReplay = async () => {
  const resp = await query.get("showInstantReplay");
  return resp;
};
const handleStartInstantReplay = async () => {
  const resp = await query.get("startInstantReplay");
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
const toggleRecordingFromExtension = async () => {
  const resp = await query.get("toggleRecordingFromExtension");
  return resp;
};

const toggleAudioMic = async () => {
  const resp = await query.get("toggleAudioMic");
  return resp;
};
const toggleMicFromExtension = async () => {
  const resp = await query.get("toggleMicFromExtension");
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
const dispatchStore = async (body) => {
  const resp = await query.post("dispatchStore", body);
  return { resp };
};
const getStore = async (body) => {
  const resp = await query.post("getStore", body);
  return (resp as any).data;
};

const stopRecordingFromExtension = async () => {
  const resp = await query.get("stopRecordingFromExtension");
  return resp;
};
const deleteRecordingFromExtension = async () => {
  const resp = await query.get("deleteRecordingFromExtension");
  return resp;
};
const submitVideoFromExtension = async () => {
  const resp = await query.get("submitVideoFromExtension");
  return resp;
};
const submitScreenShotFromExtension = async () => {
  const resp = await query.get("submitScreenShotFromExtension");
  return resp;
};
const getPersonalInformation = async () => {
  const resp = await query.get("getPersonalInformation");
  return resp;
};
const stopScreenshotExecutionFullPage = async () => {
  const resp = await query.get("stopScreenshotExecutionFullPage");
  return resp;
};

export {
  checkChecks,
  showModalByType,
  sendSettingData,
  getSettingData,
  toggleRecording,
  screenshotAction,
  toggleAudioMic,
  dispatchStore,
  getStore,
  toggleRecordingFromExtension,
  stopRecordingFromExtension,
  toggleMicFromExtension,
  deleteRecordingFromExtension,
  submitVideoFromExtension,
  showInstantReplay,
  getPersonalInformation,
  submitScreenShotFromExtension,
  stopScreenshotExecutionFullPage,
  handleStartInstantReplay,
};
