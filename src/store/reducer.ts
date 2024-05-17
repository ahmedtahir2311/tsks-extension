// reducer.js
import {
  SET_SCREEN_CAPTURE_ON,
  SET_RECORDING_TAB_ID,
  // ADD_NETWORK_REQUEST,
  // CLEAR_NETWORK_REQUESTS,
  // ADD_CONSOLE,
  // CLEAR_CONSOLES,
  // ADD_USER_ACTION,
  // CLEAR_USER_ACTIONS,
  ADD_TAB,
  CLEAR_TABS,
  // UPDATE_NETWORK_REQUEST,
  SET_RECORDING_START_TIME,
  SET_PAUSE_RECORDING,
  SET_RESUME_RECORDING,
  CLEAR_RESUME_RECORDING,
  CLEAR_PAUSE_RECORDING,
  STORE_CAPTURING_STATE,
  SET_RECORDING_MODE,
  RECORD_NEW_EVENT,
  PERSONAL_INFO,
  STORE_TOKEN,
  EXTENSION_SETTINGS,
  TABS_INFO,
  DEVTOOL_ACTIONS,
  CLEAR_DEVTOOLS,
  DEVTOOL_CONSOLES,
  DEVTOOL_NETWORKS,
} from "./actions";

const initialState = {
  recordingMode: null,
  isScreenCaptureOn: false,
  recordingTabId: null,
  recordingStartTime: null,
  isRecording: false,
  pauseTimes: [],
  resumeTimes: [],
  // networkRequests: [],
  // userActions: [],
  // consoles: [],
  tabs: [],
  instantReplays: {},

  lastActiveTabId: 0,
  lastActiveWindowId: 0,
  currentActiveTabId: 0,

  devTools: {},

  accessToken: "",
  extensionSettings: {},
  personalInfo: {},
  capturingState: {
    captureTabId: 0,

    //for Recording
    isRecording: false,
    isPaused: false,
    isRecorded: false,
    enableMic: false,
    enableVideoStream: true,
    cameraStream: "",
    videoURL: "",

    //universal
    isDelayed: false,
    delay: 0,
    type: "",

    //screenshot
    isSelecting: false,
    isCaptured: false,
    capturedUrl: "",
  },
};

function appReducer(state = initialState, action) {
  switch (action.type) {
    case RECORD_NEW_EVENT:
      const now = Date.now();
      const updatedEvents =
        state.instantReplays?.[action.payload.tabId]?.filter((event) => {
          return event?.timestamp && now - event.timestamp <= 300000;
        }) || [];

      return {
        ...state,
        instantReplays: {
          ...state.instantReplays,
          [action.payload.tabId]: [...updatedEvents, action.payload.event],
        },
      };

    case SET_SCREEN_CAPTURE_ON:
      return {
        ...state,
        isScreenCaptureOn: action.payload,
        isRecording: action.payload,
      };

    case SET_RECORDING_MODE: {
      return {
        ...state,
        recordingMode: action.payload,
      };
    }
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
    // case ADD_NETWORK_REQUEST:
    //   return {
    //     ...state,
    //     networkRequests: [...state.networkRequests, action.payload],
    //   };
    // case UPDATE_NETWORK_REQUEST:
    //   return {
    //     ...state,
    //     networkRequests: [...action.payload],
    //   };
    // case CLEAR_NETWORK_REQUESTS:
    //   return {
    //     ...state,
    //     networkRequests: [],
    //   };
    // case ADD_CONSOLE:
    //   return {
    //     ...state,
    //     consoles: [...state.consoles, action.payload],
    //   };
    // case CLEAR_CONSOLES:
    //   return {
    //     ...state,
    //     consoles: [],
    //   };
    // case ADD_USER_ACTION:
    //   return {
    //     ...state,
    //     userActions: [...state.userActions, action.payload],
    //   };
    // case CLEAR_USER_ACTIONS:
    //   return {
    //     ...state,
    //     userActions: [],
    //   };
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
    case STORE_CAPTURING_STATE:
      return {
        ...state,
        capturingState: { ...state.capturingState, ...action.payload },
      };
    case PERSONAL_INFO:
      return {
        ...state,
        personalInfo: action.payload,
      };
    case STORE_TOKEN:
      return {
        ...state,
        accessToken: action.payload,
      };
    case EXTENSION_SETTINGS:
      return {
        ...state,
        extensionSettings: action.payload,
      };
    case TABS_INFO:
      return {
        ...state,
        currentActiveTabId: action.payload.currentActiveTabId,
        lastActiveTabId: action.payload.lastActiveTabId,
        lastActiveWindowId: action.payload.lastActiveWindowId,
      };
    case CLEAR_DEVTOOLS:
      return {
        ...state,
        devTools: {},
      };
    case DEVTOOL_ACTIONS:
      return {
        ...state,
        devTools: {
          ...state.devTools,
          [action.payload.tabId]: {
            ...(state.devTools?.[action.payload.tabId] || {}),
            actions: [
              ...(state.devTools?.[action.payload.tabId]?.actions || []),
              action.payload.action,
            ],
          },
        },
      };
    case DEVTOOL_CONSOLES:
      return {
        ...state,
        devTools: {
          ...state.devTools,
          [action.payload.tabId]: {
            ...(state.devTools?.[action.payload.tabId] || {}),
            consoles: [
              ...(state.devTools?.[action.payload.tabId]?.consoles || []),
              action.payload.console,
            ],
          },
        },
      };
    case DEVTOOL_NETWORKS:
      console.log(action.payload);
      return {
        ...state,
        devTools: {
          ...state.devTools,
          [action.payload.tabId]: {
            ...(state.devTools?.[action.payload.tabId] || {}),
            networks: action.payload.network,
          },
        },
      };

    default:
      return state;
  }
}

export default appReducer;
