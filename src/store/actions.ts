// actions.js
export const SET_SCREEN_CAPTURE_ON = "SET_SCREEN_CAPTURE_ON";
export const SET_RECORDING_TAB_ID = "SET_RECORDING_TAB_ID";
export const ADD_NETWORK_REQUEST = "ADD_NETWORK_REQUEST";
export const CLEAR_NETWORK_REQUESTS = "CLEAR_NETWORK_REQUESTS";
export const ADD_USER_ACTION = "ADD_USER_ACTION";
export const CLEAR_USER_ACTIONS = "CLEAR_USER_ACTIONS";
export const ADD_CONSOLE = "ADD_CONSOLE";
export const CLEAR_CONSOLES = "CLEAR_CONSOLES";
export const ADD_TAB = "ADD_TAB";
export const CLEAR_TABS = "CLEAR_TABS";
export const UPDATE_NETWORK_REQUEST = "UPDATE_NETWORK_REQUEST";
export const SET_RECORDING_START_TIME = "SET_RECORDING_START_TIME";
export const SET_PAUSE_RECORDING = "SET_PAUSE_RECORDING";
export const SET_RESUME_RECORDING = "SET_RESUME_RECORDING";
export const CLEAR_PAUSE_RECORDING = "CLEAR_PAUSE_RECORDING";
export const CLEAR_RESUME_RECORDING = "CLEAR_RESUME_RECORDING";

//ahmed's
export const STORE_ACCESS_TOKEN = "STORE_ACCESS_TOKEN";
export const STORE_EXTENSION_SETTINGS = "STORE_EXTENSION_SETTINGS";
export const STORE_LOCATION = "STORE_LOCATION";
export const STORE_PERSONAL_INFO = "STORE_PERSONAL_INFO";
export const STORE_DELAY = "STORE_DELAY";

export const STORE_LAST_ACTIVE_TAB = "STORE_LAST_ACTIVE_TAB";
export const STORE_CAPTURE_URL = "STORE_CAPTURE_URL";
export const STORE_GENERAL_INFO = "STORE_GENERAL_INFO";
export const STORE_CAPTURING_STATE = "STORE_CAPTURING_STATE";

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

export const addNetworkRequest = (request) => ({
  type: ADD_NETWORK_REQUEST,
  payload: request,
});

export const updateNetworkRequest = (request) => ({
  type: UPDATE_NETWORK_REQUEST,
  payload: request,
});

export const clearNetworkRequests = () => ({
  type: CLEAR_NETWORK_REQUESTS,
});

export const addUserAction = (request) => ({
  type: ADD_USER_ACTION,
  payload: request,
});

export const clearUserActions = () => ({
  type: CLEAR_USER_ACTIONS,
});

export const addConsole = (request) => ({
  type: ADD_CONSOLE,
  payload: request,
});

export const clearConsoles = () => ({
  type: CLEAR_CONSOLES,
});

export const addTab = (request) => ({
  type: ADD_TAB,
  payload: request,
});

export const clearTabs = () => ({
  type: CLEAR_USER_ACTIONS,
});

//Ahmed 's Used by Extension
export const storeAccessToken = (payload) => {
  return {
    type: STORE_ACCESS_TOKEN,
    payload,
  };
};
export const storeExtensionSetting = (payload) => {
  return {
    type: STORE_EXTENSION_SETTINGS,
    payload,
  };
};
export const storeLocation = (payload) => {
  return {
    type: STORE_LOCATION,
    payload,
  };
};
export const storePersonalInfo = (payload) => {
  return {
    type: STORE_PERSONAL_INFO,
    payload,
  };
};
export const storeDelay = (payload) => {
  return {
    type: STORE_DELAY,
    payload,
  };
};

//Ahmed's used background Script
export const storeLastActiveTab = (payload) => {
  return {
    type: STORE_LAST_ACTIVE_TAB,
    payload,
  };
};

export const storeCaptureUrl = (payload) => {
  return {
    type: STORE_CAPTURE_URL,
    payload,
  };
};
export const storeGeneralInfo = (payload) => {
  return {
    type: STORE_GENERAL_INFO,
    payload,
  };
};
export const storeCapturingState = (payload) => {
  return {
    type: STORE_CAPTURING_STATE,
    payload,
  };
};

// this need to be set because of generic FUnction in Service
export default {
  STORE_ACCESS_TOKEN: storeAccessToken,
  STORE_EXTENSION_SETTINGS: storeExtensionSetting,
  STORE_LOCATION: storeLocation,
  STORE_PERSONAL_INFO: storePersonalInfo,
  STORE_DELAY: storeDelay,
  STORE_GENERAL_INFO: storeGeneralInfo,
  STORE_CAPTURING_STATE: storeCapturingState,
  STORE_CAPTURE_URL: storeCaptureUrl,
};
