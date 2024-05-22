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

const startScreenRecording = async (enableAudio = null) => {
  const resp = await query.post('startScreenRecording', { enableAudio });
  return resp;
};

const startFullScreenRecording = async (enableAudio = null) => {
  const resp = await query.post('startFullScreenRecording', {
    enableAudio,
  });
  return resp;
};

const stopScreenRecording = async () => {
  const resp = await query.get('stopScreenRecording');
  return resp;
};

const showInstantReplay = async () => {
  const resp = await query.get('showInstantReplay');
  return resp;
};
const handleStartInstantReplay = async () => {
  const resp = await query.get('startInstantReplay');
  return resp;
};

const screenshotCropped = async (data) => {
  const resp = await query.post('screenshotCropped', { ...data });
  return resp;
};

const captureScreenShot = async (data) => {
  const resp = await query.post('captureScreenShot', { ...data });
  return resp;
};

const captureFullPageScreenshot = async (data) => {
  const resp = await query.post('captureFullPageScreenshot', { ...data });
  return resp;
};

const captureSelectedArea = async (data) => {
  const resp = await query.post('captureSelectedArea', { ...data });
  return resp;
};

const toggleRecording = async () => {
  const resp = await query.get('toggleRecording');
  return resp;
};

const discardScreenRecording = async () => {
  const resp = await query.get('discardScreenRecording');
  return resp;
};

const toggleRecordingFromExtension = async () => {
  const resp = await query.get('toggleRecordingFromExtension');
  return resp;
};

const toggleAudioMic = async () => {
  const resp = await query.get('toggleAudioMic');
  return resp;
};
const toggleMicFromExtension = async () => {
  const resp = await query.get('toggleMicFromExtension');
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

const createCheck = async (body) => {
  const resp = await query.post('createCheck', body);
  return { resp };
};
const dispatchStore = async (body) => {
  const resp = await query.post('dispatchStore', body);
  return { resp };
};
const getStore = async (body) => {
  const resp = await query.post('getStore', body);
  return (resp as any).data;
};

const stopRecordingFromExtension = async () => {
  const resp = await query.get('stopRecordingFromExtension');
  return resp;
};

const submitVideoFromExtension = async () => {
  const resp = await query.get('submitVideoFromExtension');
  return resp;
};
const submitScreenShotFromExtension = async () => {
  const resp = await query.get('submitScreenShotFromExtension');
  return resp;
};
const getPersonalInformation = async () => {
  const resp = await query.get('getPersonalInformation');
  return resp;
};
const stopScreenshotExecutionFullPage = async () => {
  const resp = await query.get('stopScreenshotExecutionFullPage');
  return resp;
};

export {
  createCheck,
  startScreenRecording,
  stopScreenRecording,
  startFullScreenRecording,
  sendSettingData,
  getSettingData,
  toggleRecording,
  toggleAudioMic,
  dispatchStore,
  getStore,
  toggleRecordingFromExtension,
  stopRecordingFromExtension,
  toggleMicFromExtension,
  submitVideoFromExtension,
  showInstantReplay,
  getPersonalInformation,
  submitScreenShotFromExtension,
  stopScreenshotExecutionFullPage,
  handleStartInstantReplay,
  screenshotCropped,
  captureScreenShot,
  captureFullPageScreenshot,
  captureSelectedArea,
  discardScreenRecording,
};
