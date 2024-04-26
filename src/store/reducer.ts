// reducer.js
import {
  SET_SCREEN_CAPTURE_ON,
  SET_RECORDING_TAB_ID,
  ADD_NETWORK_REQUEST,
  CLEAR_NETWORK_REQUESTS,
  ADD_CONSOLE,
  CLEAR_CONSOLES,
  ADD_USER_ACTION,
  CLEAR_USER_ACTIONS,
  ADD_TAB,
  CLEAR_TABS,
  UPDATE_NETWORK_REQUEST,
  SET_RECORDING_START_TIME,
  SET_PAUSE_RECORDING,
  SET_RESUME_RECORDING,
  CLEAR_RESUME_RECORDING,
  CLEAR_PAUSE_RECORDING,

  //ahmed's
  STORE_ACCESS_TOKEN,
  STORE_EXTENSION_SETTINGS,
  STORE_LOCATION,
  STORE_PERSONAL_INFO,
  STORE_DELAY,
  STORE_LAST_ACTIVE_TAB,
  STORE_CAPTURE_URL,
  STORE_GENERAL_INFO,
  STORE_CAPTURING_STATE,
} from "./actions";

const initialState = {
  isScreenCaptureOn: false,
  recordingTabId: null,
  recordingStartTime: null,
  isRecording: false,
  pauseTimes: [],
  resumeTimes: [],
  networkRequests: [],
  userActions: [],
  consoles: [],
  tabs: [],

  //ahmed
  user: {},
  extensionSetting: {},
  generalInfo: {},
  location: "",
  accessToken: "",
  delay: 0,
  lastActiveTab: 0,
  lastActiveWindow: 0,
  captureURL: "",
  capturingState: {
    isCapturing: false,
    captured: false,
  },
};

function appReducer(state = initialState, action) {
  switch (action.type) {
    case SET_SCREEN_CAPTURE_ON:
      return {
        ...state,
        isScreenCaptureOn: action.payload,
        isRecording: action.payload,
      };
    case SET_RECORDING_TAB_ID:
      return {
        ...state,
        recordingTabId: action.payload,
      };
    case SET_RECORDING_START_TIME:
      return {
        ...state,
        recordingStartTime: action.payload,
      };
    case SET_PAUSE_RECORDING:
      return {
        ...state,
        pauseTimes: [...state.pauseTimes, action.payload.pauseTime],
        isRecording: false,
      };
    case SET_RESUME_RECORDING:
      return {
        ...state,
        resumeTimes: [...state.resumeTimes, action.payload.resumeTime],
        isRecording: true,
      };
    case CLEAR_PAUSE_RECORDING:
      return {
        ...state,
        pauseTimes: [],
      };
    case CLEAR_RESUME_RECORDING:
      return {
        ...state,
        resumeTimes: [],
      };
    case ADD_NETWORK_REQUEST:
      return {
        ...state,
        networkRequests: [...state.networkRequests, action.payload],
      };
    case UPDATE_NETWORK_REQUEST:
      return {
        ...state,
        networkRequests: [...action.payload],
      };
    case CLEAR_NETWORK_REQUESTS:
      return {
        ...state,
        networkRequests: [],
      };
    case ADD_CONSOLE:
      return {
        ...state,
        consoles: [...state.consoles, action.payload],
      };
    case CLEAR_CONSOLES:
      return {
        ...state,
        consoles: [],
      };
    case ADD_USER_ACTION:
      return {
        ...state,
        userActions: [...state.userActions, action.payload],
      };
    case CLEAR_USER_ACTIONS:
      return {
        ...state,
        userActions: [],
      };
    case ADD_TAB:
      return {
        ...state,
        tabs: [...state.tabs, action.payload],
      };
    case CLEAR_TABS:
      return {
        ...state,
        tabs: [],
      };
    //ahmed
    case STORE_ACCESS_TOKEN:
      return {
        ...state,
        accessToken: action.payload,
      };
    case STORE_EXTENSION_SETTINGS:
      return {
        ...state,
        extensionSetting: action.payload,
      };
    case STORE_LOCATION:
      return {
        ...state,
        location: action.payload,
      };
    case STORE_PERSONAL_INFO:
      return {
        ...state,
        user: action.payload,
      };
    case STORE_DELAY:
      return {
        ...state,
        delay: action.payload,
      };
    case STORE_LAST_ACTIVE_TAB:
      return {
        ...state,
        lastActiveTab: action.payload.tabId,
        lastActiveWindow: action.payload.windowId,
      };

    case STORE_CAPTURE_URL:
      return {
        ...state,
        captureURL: action.payload,
      };
    case STORE_GENERAL_INFO:
      return {
        ...state,
        generalInfo: { ...state.generalInfo, ...action.payload },
      };
    case STORE_CAPTURING_STATE:
      return {
        ...state,
        capturingState: { ...action.payload },
      };

    default:
      return state;
  }
}

export default appReducer;
