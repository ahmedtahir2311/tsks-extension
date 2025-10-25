// export const ADD_TAB = "ADD_TAB";
export const CLEAR_TABS = "CLEAR_TABS";
export const RECORD_NEW_EVENT = "RECORD_NEW_EVENT";

export const DEVTOOL_CONSOLES = "DEVTOOL_CONSOLES";
export const DEVTOOL_ACTIONS = "DEVTOOL_ACTIONS";
export const DEVTOOL_NETWORKS = "DEVTOOL_NETWORKS";
export const CLEAR_DEVTOOLS = "CLEAR_DEVTOOLS";
export const SET_INITIATOR_TAB_ID = "SET_INITIATOR_TAB_ID";
export const SET_INSTANT_INITIATOR_TAB_ID = "SET_INSTANT_INITIATOR_TAB_ID";
export const START_RECORDING = "START_RECORDING";
export const TOGGLE_RECORDING = "TOGGLE_RECORDING";
export const TOGGLE_MIC = "TOGGLE_MIC";
export const TOGGLE_CAM = "TOGGLE_CAM";
export const FINISH_RECORDING = "FINISH_RECORDING";
export const UPDATE_EXTENSION_STATE = "UPDATE_EXTENSION_STATE";
export const UPDATE_EXTENSION_DIMENSION = "UPDATE_EXTENSION_DIMENSION";
export const CAPTURE_SCREENSHOT = "CAPTURE_SCREENSHOT";
export const UPDATE_IMAGE = "UPDATE_IMAGE";
export const Add_COMMENT_FILE = "ADD_COMMENT_FILE";
export const ADD_COMMENT_TEXT = "ADD_COMMENT_TEXT";
export const SET_DELAY_TYPE = "SET_DELAY_TYPE";
export const INITIAL_STATE = "INITIAL_STATE";
export const DISCARD_RECORDING = "DISCARD_RECORDING";
export const SET_TRIM_VALUES = "SET_TRIM_VALUES";
export const AUDIO_ENABLE = "AUDIO_ENABLE";
export const FINISH_INSTANT_REPLAY = "FINISH_INSTANT_REPLAY";
export const SET_INSTANT_TIMES = "SET_INSTANT_TIMES";
export const UPDATE_DEVTOOLS = "UPDATE_DEVTOOLS";
export const SET_TAB_INFO = "SET_TAB_INFO";
export const DELETE_TABS_EVENTS = "DELETE_TABS_EVENTS";
export const REMOVE_SPECIFIC_TAB_DEVTOOLS = "REMOVE_SPECIFIC_TAB_DEVTOOLS";
export const RECORDING_TABS_IDS = "RECORDING_TABS_IDS";
export const SET_DURATION = "SET_DURATION";
export const ASSIGN_PROJECT = "ASSIGN_PROJECT";
export const ASSIGN_TAG = "ASSIGN_TAG";
export const ASSIGN_TITLE = "ASSIGN_TITLE";
export const ASSIGN_IS_PUBLIC = "ASSIGN_IS_PUBLIC";
export const TOGGLE_FLOATING_TOOLBAR = "TOGGLE_FLOATING_TOOLBAR";
export const SAVE_CHUNK = "SAVE_CHUNK";

export const setInitiatorTabId = (id) => ({
  type: SET_INITIATOR_TAB_ID,
  payload: id,
});

export const setInitiatorInitiatorTabId = (id) => ({
  type: SET_INSTANT_INITIATOR_TAB_ID,
  payload: id,
});
export const setTabInfo = (tabId, tabInfo, timeStamp) => {
  return {
    type: SET_TAB_INFO,
    payload: { tabId, tabInfo: { ...tabInfo, createdAt: timeStamp } },
  };
};

export const setDelayAndType = (payload) => ({
  type: SET_DELAY_TYPE,
  payload: payload,
});
export const setInitialState = () => ({
  type: INITIAL_STATE,
});

export const setAudioForRecording = (audio) => {
  return {
    type: AUDIO_ENABLE,
    payload: audio,
  };
};

export const startTabRecording = (mode, recordingPreview) => {
  return {
    type: START_RECORDING,
    payload: { mode, recordingPreview },
  };
};

export const togglePause = (isPaused) => ({
  type: TOGGLE_RECORDING,
  payload: isPaused,
});

export const toggleMic = (isMuted) => ({
  type: TOGGLE_MIC,
  payload: isMuted,
});

export const toggleCam = (showCam) => {
  return {
    type: TOGGLE_CAM,
    payload: showCam,
  };
};

export const toggleFloatingToolbar = (isFloatingToolbar) => {
  return {
    type: TOGGLE_FLOATING_TOOLBAR,
    payload: isFloatingToolbar,
  };
};

export const finishRecording = (total, deviceInfo) => {
  return {
    type: FINISH_RECORDING,
    payload: { total, deviceInfo },
  };
};

export const saveChunk = (chunk, index) => {
  return {
    type: SAVE_CHUNK,
    payload: { chunk, index },
  };
};
export const finishInstantReplay = (source, deviceInfo, instantPreview) => {
  return {
    type: FINISH_INSTANT_REPLAY,
    payload: { source: JSON.stringify(source), deviceInfo, instantPreview },
  };
};
export const discardRecording = () => {
  return {
    type: DISCARD_RECORDING,
  };
};
export const setTrimValues = ({ start, end, duration }) => {
  return {
    type: SET_TRIM_VALUES,
    payload: {
      start,
      end,
      duration,
    },
  };
};

export const updateExtensionDimension = (state) => {
  return {
    type: UPDATE_EXTENSION_DIMENSION,
    payload: state,
  };
};
export const updateExtensionState = (state) => {
  return {
    type: UPDATE_EXTENSION_STATE,
    payload: state,
  };
};

export const captureScreenshot = (source, type, deviceInfo) => {
  return {
    type: CAPTURE_SCREENSHOT,
    payload: {
      source,
      type,
      deviceInfo,
    },
  };
};

export const updateImage = (source) => {
  return {
    type: UPDATE_IMAGE,
    payload: source,
  };
};

export const addCommentText = (texts) => {
  return {
    type: ADD_COMMENT_TEXT,
    payload: texts,
  };
};

export const addCommentFile = (files) => {
  return {
    type: Add_COMMENT_FILE,
    payload: files,
  };
};

export const recordNewEvent = (event, tabId, duration: 5) => {
  return {
    type: RECORD_NEW_EVENT,
    payload: {
      event,
      tabId,
      duration,
    },
  };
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
export const instantStartEndTime = ({ startTime, endTime }) => {
  return { type: SET_INSTANT_TIMES, payload: { startTime, endTime } };
};
export const setDuration = ({ duration }) => {
  return { type: SET_DURATION, payload: { duration } };
};

export const updateDevtools = (payload) => {
  return { type: UPDATE_DEVTOOLS, payload };
};

export const deleteTabEvents = ({ tabId }) => {
  return { type: DELETE_TABS_EVENTS, payload: tabId };
};
export const removeSpecificDevtools = ({ tabId }) => {
  return { type: REMOVE_SPECIFIC_TAB_DEVTOOLS, payload: tabId };
};
export const storeRecordingTab = ({ tabId }) => {
  return { type: RECORDING_TABS_IDS, payload: tabId };
};

export const assignProject = (projectId) => {
  return { type: ASSIGN_PROJECT, payload: projectId };
};
export const assignTag = (tagIds) => {
  return { type: ASSIGN_TAG, payload: tagIds };
};
export const assignTitle = (title) => {
  return { type: ASSIGN_TITLE, payload: title };
};
export const assignIsPublic = (isPublic) => {
  return { type: ASSIGN_IS_PUBLIC, payload: isPublic };
};

export const actionsForReact = {
  updateImage,
  discardRecording,
  addCommentFile,
  addCommentText,
  setTrimValues,
  instantStartEndTime,
  setDuration,
  assignProject,
  assignTag,
  assignTitle,
  assignIsPublic,
  saveChunk
};
