// actions.js
export const SET_SCREEN_CAPTURE_ON = "SET_SCREEN_CAPTURE_ON";
export const SET_RECORDING_TAB_ID = "SET_RECORDING_TAB_ID";
// export const ADD_NETWORK_REQUEST = "ADD_NETWORK_REQUEST";
// export const CLEAR_NETWORK_REQUESTS = "CLEAR_NETWORK_REQUESTS";
// export const ADD_USER_ACTION = "ADD_USER_ACTION";
// export const CLEAR_USER_ACTIONS = "CLEAR_USER_ACTIONS";
// export const ADD_CONSOLE = "ADD_CONSOLE";
// export const CLEAR_CONSOLES = "CLEAR_CONSOLES";
export const ADD_TAB = "ADD_TAB";
export const CLEAR_TABS = "CLEAR_TABS";
// export const UPDATE_NETWORK_REQUEST = "UPDATE_NETWORK_REQUEST";
export const SET_RECORDING_START_TIME = "SET_RECORDING_START_TIME";
export const SET_PAUSE_RECORDING = "SET_PAUSE_RECORDING";
export const SET_RESUME_RECORDING = "SET_RESUME_RECORDING";
export const CLEAR_PAUSE_RECORDING = "CLEAR_PAUSE_RECORDING";
export const CLEAR_RESUME_RECORDING = "CLEAR_RESUME_RECORDING";
export const STORE_CAPTURING_STATE = "STORE_CAPTURING_STATE";
export const SET_RECORDING_MODE = "SET_RECORDING_MODE";
export const RECORD_NEW_EVENT = "RECORD_NEW_EVENT";
export const PERSONAL_INFO = "PERSONAL_INFO";
export const STORE_TOKEN = "STORE_TOKEN";
export const EXTENSION_SETTINGS = "EXTENSION_SETTINGS";
export const TABS_INFO = "TABS_INFO";

export const DEVTOOL_CONSOLES = "DEVTOOL_CONSOLES";
export const DEVTOOL_ACTIONS = "DEVTOOL_ACTIONS";
export const DEVTOOL_NETWORKS = "DEVTOOL_NETWORKS";
export const CLEAR_DEVTOOLS = "CLEAR_DEVTOOLS";

export const setScreenCaptureOn = (isOn) => ({
  type: SET_SCREEN_CAPTURE_ON,
  payload: isOn,
});

export const setRecordingTabId = (id) => ({
  type: SET_RECORDING_TAB_ID,
  payload: id,
});

export const setRecordingStartTime = (payload) => ({
  type: SET_RECORDING_START_TIME,
  payload: payload,
});

export const setPauseRecording = () => ({
  type: SET_PAUSE_RECORDING,
  payload: { pauseTime: Date.now() },
});

export const setResumeRecording = () => ({
  type: SET_RESUME_RECORDING,
  payload: { resumeTime: Date.now() },
});

export const clearPauseRecording = () => ({
  type: CLEAR_PAUSE_RECORDING,
});

export const clearResumeRecording = () => ({
  type: CLEAR_RESUME_RECORDING,
});

// export const addNetworkRequest = (request) => ({
//   type: ADD_NETWORK_REQUEST,
//   payload: request,
// });

// export const updateNetworkRequest = (request) => ({
//   type: UPDATE_NETWORK_REQUEST,
//   payload: request,
// });

// export const clearNetworkRequests = () => ({
//   type: CLEAR_NETWORK_REQUESTS,
// });

// export const addUserAction = (request) => ({
//   type: ADD_USER_ACTION,
//   payload: request,
// });

// export const clearUserActions = () => ({
//   type: CLEAR_USER_ACTIONS,
// });

// export const addConsole = (request) => ({
//   type: ADD_CONSOLE,
//   payload: request,
// });

// export const clearConsoles = () => ({
//   type: CLEAR_CONSOLES,
// });

export const addTab = (request) => ({
  type: ADD_TAB,
  payload: request,
});

export const clearTabs = () => ({
  type: CLEAR_TABS,
});

export const capturingState = (request) => ({
  type: STORE_CAPTURING_STATE,
  payload: request,
});

export const setRecordingMode = (mode) => {
  return {
    type: SET_RECORDING_MODE,
    payload: mode,
  };
};

export const setPersonalInfo = (payload) => {
  return { type: PERSONAL_INFO, payload: payload };
};

export const setExtensionSettings = (payload) => {
  return { type: EXTENSION_SETTINGS, payload: payload };
};

export const recordNewEvent = (event, tabId) => {
  return {
    type: RECORD_NEW_EVENT,
    payload: {
      event,
      tabId,
    },
  };
};

export const setToken = (payload) => {
  return { type: STORE_TOKEN, payload: payload };
};
export const setTabsData = (payload) => {
  return { type: TABS_INFO, payload: payload };
};
export const setDevtoolConsoles = (payload) => {
  return { type: DEVTOOL_CONSOLES, payload: payload };
};
export const setDevtoolsActions = (payload) => {
  return { type: DEVTOOL_ACTIONS, payload: payload };
};
export const setDevtoolsNetworks = (payload) => {
  return { type: DEVTOOL_NETWORKS, payload: payload };
};
export const clearDevtools = () => {
  return { type: CLEAR_DEVTOOLS };
};

export default {
  STORE_CAPTURING_STATE: capturingState,
  STORE_TOKEN: setToken,
  PERSONAL_INFO: setPersonalInfo,
};
