import {
  ADD_TAB,
  CLEAR_TABS,
  RECORD_NEW_EVENT,
  TABS_INFO,
  DEVTOOL_ACTIONS,
  CLEAR_DEVTOOLS,
  DEVTOOL_CONSOLES,
  DEVTOOL_NETWORKS,
  SET_INITIATOR_TAB_ID,
  START_RECORDING,
  TOGGLE_RECORDING,
  TOGGLE_MIC,
  FINISH_RECORDING,
  UPDATE_EXTENSION_STATE,
  CAPTURE_SCREENSHOT,
  UPDATE_IMAGE,
  DISCARD_CAPTURE,
  Add_COMMENT_FILE,
  ADD_COMMENT_TEXT,
  SET_DELAY_TYPE,
  INITIAL_STATE,
  DISCARD_RECORDING,
} from './actions';

const initialState = {
  tabs: [], // TODO Needs to be removed
  instantReplays: {},

  lastActiveTabId: 0, // TODO Needs to be removed
  lastActiveWindowId: 0, // TODO Needs to be removed
  currentActiveTabId: 0, // TODO  Needs to be removed

  devTools: {},

  initiatorTabId: null,
  extensionState: '/', //capturing ,selecting ,  captured, , tabRecording, desktopRecording, fullPageScreenshot, selectedAreaScreenshot, loading, delay
  recording: {
    isRecording: false,
    mode: null,
    isPaused: false,
    isMuted: true,
    videoUrl: '', // TODO Needs to be removed
    startTime: null,
    pauseTimes: [],
    resumeTimes: [],
    // TODO endTime, trimStart & trimEnd
  },

  //ahmed added to store Delay and Type
  delay: {
    value: 0,
    type: 'screenshot', //video
  },

  captured: {
    source: '',
    type: '',
    deviceInfo: {
      url: '',
      device: '',
      browser: '',
      viewPortSize: '',
      networkSpeed: '',
    },
    comment: {
      text: '',
      files: [],
    },
  },
};

function appReducer(state = initialState, action) {
  switch (action.type) {
    case INITIAL_STATE:
      return {
        ...initialState,
      };

    case RECORD_NEW_EVENT:
      const now = Date.now();
      const updatedEvents =
        state.instantReplays?.[action.payload.tabId]?.filter((event) => {
          return event?.timestamp && now - event.timestamp <= 300000; // Hard coded 5 minutes limit
        }) || [];

      return {
        ...state,
        instantReplays: {
          ...state.instantReplays,
          [action.payload.tabId]: [...updatedEvents, action.payload.event],
        },
      };

    case UPDATE_EXTENSION_STATE:
      return {
        ...state,
        extensionState: action.payload,
      };

    case SET_INITIATOR_TAB_ID:
      return {
        ...state,
        initiatorTabId: action.payload,
      };
    case SET_DELAY_TYPE:
      return {
        ...state,
        delay: { ...state.delay, ...action.payload },
      };

    case START_RECORDING:
      return {
        ...state,
        extensionState: action.payload,
        recording: {
          isRecording: true,
          mode: action.payload,
          isMuted: true,
          videoUrl: '',
          pauseTimes: [],
          resumeTimes: [],
          isPaused: false,
          startTime: Date.now(),
        },
      };

    case TOGGLE_RECORDING:
      return {
        ...state,
        recording: {
          ...state.recording,
          isPaused: action.payload,
          ...(action.payload
            ? { pauseTimes: [...state.recording.pauseTimes, Date.now()] }
            : { resumeTimes: [...state.recording.resumeTimes, Date.now()] }),
        },
      };

    case TOGGLE_MIC:
      return {
        ...state,
        recording: {
          ...state.recording,
          isMuted: action.payload,
        },
      };

    case FINISH_RECORDING:
      return {
        ...state,
        extensionState: 'captured',
        recording: {
          ...state.recording,
          videoUrl: action.payload,
        },
        captured: {
          source: action.payload.video,
          type: state.recording.mode,
          deviceInfo: action.payload.deviceInfo,
          comment: {
            text: '',
            files: [],
          },
        },
      };
    case DISCARD_RECORDING:
      return {
        ...state,
        extensionState: '/',
        recording: {
          ...initialState.recording,
        },
        captured: {
          ...initialState.captured,
        },
      };

    case CAPTURE_SCREENSHOT:
      return {
        ...state,
        extensionState: 'captured',

        captured: {
          source: action.payload.source,
          type: action.payload.type,
          deviceInfo: action.payload.deviceInfo,
          comment: {
            text: '',
            files: [],
          },
        },
      };

    case UPDATE_IMAGE:
      return {
        ...state,
        captured: {
          ...state.captured,
          source: action.payload,
        },
      };

    case DISCARD_CAPTURE:
      // TODO common initial state.
      return {
        ...state,
        extensionState: '/',
        recording: {
          isRecording: false,
          mode: null,
          isPaused: false,
          isMuted: true,
          videoUrl: '',
          startTime: null,
          pauseTimes: [],
          resumeTimes: [],
        },
        captured: {
          source: '',
          type: '',
          deviceInfo: {
            url: '',
            device: '',
            browser: '',
            viewPortSize: '',
            networkSpeed: '',
          },
          comment: {
            text: '',
            files: [],
          },
        },
      };

    case ADD_COMMENT_TEXT:
      return {
        ...state,
        captured: {
          ...state.captured,
          comment: {
            files: state.captured.comment.files,
            text: action.payload,
          },
        },
      };

    case Add_COMMENT_FILE:
      return {
        ...state,
        captured: {
          ...state.captured,
          comment: {
            files: action.payload,
            text: state.captured.comment.text,
          },
        },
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
