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

const startScreenRecording = async (data) => {

  const resp = await query.post("startScreenRecording", data);
  return resp;
};

const startFullScreenRecording = async (data) => {
  const resp = await query.post("startFullScreenRecording", data);
  return resp;
};

const getCountDownValue = async () => {
  const resp = await query.get("getCountDownValue");
  return resp;
};
const getCountDownType = async () => {
  const resp = await query.get("getCountDownType");
  return resp;
};
const getDimensions = async () => {
  const resp = await query.get("getDimensions");
  return resp;
};
const getInitialSeconds = async () => {
  const resp = await query.get("getInitialSeconds");
  return (resp as any)?.data;
};

const stopScreenRecording = async () => {
  const resp = await query.get("stopScreenRecording");
  return resp;
};

const showInstantReplay = async () => {
  const resp = await query.get("showInstantReplay");
  return resp;
};
const handleStartInstantReplay = async () => {
  const resp = await query.get("checkForInstantRecord");
  return resp;
};

const screenshotCropped = async (data) => {
  const resp = await query.post("screenshotCropped", { ...data });
  return resp;
};

const captureScreenShot = async (data) => {
  const resp = await query.post("captureScreenShot", { ...data });
  return resp;
};
const startSelection = async (data) => {
  const resp = await query.post("startSelection", { ...data });
  return resp;
};

const captureFullPageScreenshot = async (data) => {
  const resp = await query.post("captureFullPageScreenshot", { ...data });
  return resp;
};

const captureSelectedArea = async (data) => {
  const resp = await query.post("captureSelectedArea", { ...data });
  return resp;
};

const toggleRecording = async () => {
  const resp = await query.get("toggleRecording");
  return resp;
};

const discardScreenRecording = async () => {
  const resp = await query.get("discardScreenRecording");
  return resp;
};

const setInitiator = async () => {
  const resp = await query.get("setInitiatorTab");
  return resp;
};

const toggleAudioMic = async () => {
  const resp = await query.get("toggleAudioMic");
  return resp;
};
const toggleVideoCam = async () => {
  const resp = await query.get("toggleVideoCam");
  return resp;
};
const toggleFloatingToolbar = async (value?: boolean) => {
  console.log("got value inside the common to be:", value)
  const resp = await query.post("toggleFloatingToolbarState", value );
  return resp;
};

const createCheck = async () => {
  const resp = await query.get("createCheck");
  return resp;
};
const dispatchStore = async (body) => {
  const resp = await query.post("dispatchStore", body);
  return { resp };
};
const getDeviceInfo = async () => {
  const resp = await query.get("getDeviceInfo");
  return (resp as any).data;
};
const getStore = async (body) => {
  const resp = await query.post("getStore", body);
  return (resp as any).data;
};

const stopScreenshotExecutionFullPage = async () => {
  const resp = await query.get("stopScreenshotExecutionFullPage");
  return resp;
};
const getInitialExtensionState = async () => {
  const resp = await query.get("getInitialExtensionState");
  return (resp as any).data;
};

const getProjectsScript = async () => {
  const resp = await query.get("getProjects");
  return resp;
};

const getCheckTagsScript = async () => {
  const resp = await query.get("getCheckTags");
  return resp;
};

const createProjectScript = async (body) => {
  const resp = await query.post("createProject", body);
  return resp;
};

const createTagScript = async (body) => {
  const resp = await query.post("createTag", body);
  return resp;
};

const pauseCountdown = async () => {
  const resp = await query.get("pauseCountdown");
  return resp;
};

const resumeCountdown = async () => {
  const resp = await query.get("resumeCountdown");
  return resp;
};

const toggleCountdown = async () => {
  const resp = await query.get("toggleCountdown");
  return resp;
};

const getCurrentCountdownValue = async () => {
  const resp = await query.get("getCurrentCountdownValue");
  return resp;
};

export {
  createCheck,
  startScreenRecording,
  stopScreenRecording,
  startFullScreenRecording,
  toggleRecording,
  toggleAudioMic,
  dispatchStore,
  getStore,
  showInstantReplay,
  stopScreenshotExecutionFullPage,
  handleStartInstantReplay,
  screenshotCropped,
  captureScreenShot,
  startSelection,
  captureFullPageScreenshot,
  captureSelectedArea,
  getCountDownValue,
  getCountDownType,
  discardScreenRecording,
  setInitiator,
  getDeviceInfo,
  getInitialSeconds,
  getInitialExtensionState,
  getDimensions,
  toggleVideoCam,
  getProjectsScript,
  getCheckTagsScript,
  createProjectScript,
  createTagScript,
  pauseCountdown,
  resumeCountdown,
  toggleCountdown,
  getCurrentCountdownValue,
  toggleFloatingToolbar
  };
