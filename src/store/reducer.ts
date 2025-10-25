import { filteredDevtools } from "../background/helper-functions";
import { filterOldEvents } from "../background/helpers/instant-reply";
import {
  RECORD_NEW_EVENT,
  DEVTOOL_ACTIONS,
  CLEAR_DEVTOOLS,
  DEVTOOL_CONSOLES,
  DEVTOOL_NETWORKS,
  SET_INITIATOR_TAB_ID,
  START_RECORDING,
  TOGGLE_RECORDING,
  TOGGLE_MIC,
  TOGGLE_CAM,
  FINISH_RECORDING,
  UPDATE_EXTENSION_STATE,
  CAPTURE_SCREENSHOT,
  UPDATE_IMAGE,
  Add_COMMENT_FILE,
  ADD_COMMENT_TEXT,
  SET_DELAY_TYPE,
  INITIAL_STATE,
  DISCARD_RECORDING,
  SET_TRIM_VALUES,
  AUDIO_ENABLE,
  SET_INSTANT_INITIATOR_TAB_ID,
  FINISH_INSTANT_REPLAY,
  SET_INSTANT_TIMES,
  UPDATE_DEVTOOLS,
  SET_TAB_INFO,
  DELETE_TABS_EVENTS,
  REMOVE_SPECIFIC_TAB_DEVTOOLS,
  RECORDING_TABS_IDS,
  UPDATE_EXTENSION_DIMENSION,
  SET_DURATION,
  ASSIGN_PROJECT,
  ASSIGN_TAG,
  ASSIGN_TITLE,
  ASSIGN_IS_PUBLIC,
  TOGGLE_FLOATING_TOOLBAR,
  SAVE_CHUNK
} from "./actions";

// Additional action type for periodic cleanup
const CLEANUP_INSTANT_REPLAY_EVENTS = "CLEANUP_INSTANT_REPLAY_EVENTS";

const initialState = {
  instantReplays: {},
  // Track event counts per tab to optimize cleanup
  instantReplayEventCounts: {},

  devTools: {},

  initiatorTabId: null,
  instantInitiatorTabId: null,
  extensionState: "/", //capturing ,selecting ,  captured, , currentTab, fullScreen, fullPageScreenshot, selectedAreaScreenshot, loading, delay
  recording: {
    recordingTabIds: [],
    isRecording: false,
    mode: null,
    isPaused: false,
    isMuted: true,
    showCam: false,
    isFloatingToolbar: true,
    startTime: null,
    pauseTimes: [],
    resumeTimes: [],
    endTime: null,
    trimStart: 0,
    trimEnd: 100,
    fullDuration: 100,
  },
  dimensions: {},

  // added to store Delay and Type
  delay: {
    value: 0,
    type: "screenshot", //video
  },

  captured: {
    source: "",
    type: "",
    deviceInfo: {
      url: "",
      device: "",
      browser: "",
      viewPortSize: "",
      networkSpeed: "",
    },
    files: [],
    comments: [],
    isPublic: false,
    projectId: null,
    tagIds: [],
    title: "",
  },
  videoChunks:[]
};

function appReducer(state = initialState, action) {
  switch (action.type) {
    case INITIAL_STATE:
      return {
        ...initialState,
      };

    case RECORD_NEW_EVENT:
      const tabId = action.payload.tabId;
      const currentEvents = state.instantReplays?.[tabId] || [];
      const currentCount = state.instantReplayEventCounts?.[tabId] || 0;
      
      // Only filter old events every 100 events to reduce CPU overhead
      // This batching significantly improves performance
      const shouldCleanup = currentCount % 100 === 0;
      
      let eventsToStore;
      if (shouldCleanup) {
        const updatedEvents = filterOldEvents(
          currentEvents,
          action.payload.duration
        );
        eventsToStore = [...updatedEvents, action.payload.event];
      } else {
        eventsToStore = [...currentEvents, action.payload.event];
      }

      return {
        ...state,
        instantReplays: {
          ...state.instantReplays,
          [tabId]: eventsToStore,
        },
        instantReplayEventCounts: {
          ...state.instantReplayEventCounts,
          [tabId]: currentCount + 1,
        },
      };

    case UPDATE_EXTENSION_STATE:
      return {
        ...state,
        extensionState: action.payload,
      };
    case UPDATE_EXTENSION_DIMENSION:
      return {
        ...state,
        dimensions: action.payload,
      };

    case SET_INITIATOR_TAB_ID:
      return {
        ...state,
        initiatorTabId: action.payload,
      };

    case SET_INSTANT_INITIATOR_TAB_ID:
      return {
        ...state,
        instantInitiatorTabId: action.payload,
      };

    case SET_DELAY_TYPE:
      return {
        ...state,
        delay: { ...state.delay, ...action.payload },
      };

    case AUDIO_ENABLE:
      return {
        ...state,
        recording: {
          ...state.recording,
          isMuted: action.payload,
        },
      };
    case TOGGLE_CAM:
      return {
        ...state,
        recording: {
          ...state.recording,
          showCam: action.payload,
        },
      };

    case TOGGLE_FLOATING_TOOLBAR:
      return {
        ...state,
        recording: {
          ...state.recording,
          isFloatingToolbar: action.payload.data,
        },
      };

    case RECORDING_TABS_IDS:
      const idExist = state.recording.recordingTabIds.some(
        (x) => x === action.payload
      );
      if (idExist) {
        return { ...state };
      } else {
        return {
          ...state,
          recording: {
            ...state.recording,
            recordingTabIds: [
              ...state.recording.recordingTabIds,
              action.payload,
            ],
          },
        };
      }

    case START_RECORDING:
      return {
        ...state,
        extensionState: action.payload.mode,
        recording: {
          ...state.recording,
          isRecording: true,
          mode: action.payload.mode,
          pauseTimes: [],
          resumeTimes: [],
          isPaused: false,
          startTime: Date.now(),
          endTime: null,
          trimStart: null,
          trimEnd: null,
        },
        captured: {
          ...state.captured,
          preview: action.payload.recordingPreview,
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
        extensionState: "captured",
        recording: {
          ...state.recording,
          isRecording: false,
          mode: "",
          endTime: Date.now(),
        },
        captured: {
          ...state.captured,
          source: action.payload.video,
          type: state.recording.mode,
          deviceInfo: action.payload.deviceInfo,
          comments: [],
          files: [],
          total: action.payload.total,
        },
      };

    case SAVE_CHUNK:
      return {
        ...state,
        [`videoChunks-${action.payload.index}`]: action.payload.chunk,
      };

    case FINISH_INSTANT_REPLAY:
      return {
        ...state,
        extensionState: "captured",
        captured: {
          source: action.payload.source,
          preview: action.payload.instantPreview,
          type: "instantReplay",
          deviceInfo: action.payload.deviceInfo,
          comments: [],
          files: []
        },
      };

    case DELETE_TABS_EVENTS:
      const instantReplayEvents = { ...state.instantReplays };
      const instantReplayEventCountsCopy = { ...state.instantReplayEventCounts };

      delete instantReplayEvents[action.payload];
      delete instantReplayEventCountsCopy[action.payload];

      return {
        ...state,
        instantReplays: instantReplayEvents,
        instantReplayEventCounts: instantReplayEventCountsCopy,
      };

    case SET_INSTANT_TIMES:
      return {
        ...state,
        recording: {
          ...state.recording,
          startTime: action.payload.startTime,
          endTime: action.payload.endTime,
        },
      };
    case SET_DURATION:
      return {
        ...state,
        recording: {
          ...state.recording,
          fullDuration: action.payload.duration,
        },
      };

    case SET_TRIM_VALUES:
      return {
        ...state,
        recording: {
          ...state.recording,
          trimStart: action.payload.start,
          trimEnd: action.payload.end,
          duration: action.payload.duration,
        },
      };

    case DISCARD_RECORDING:
      return {
        ...state,
        extensionState: "/",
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
        extensionState: "captured",

        captured: {
          source: action.payload.source,
          type: action.payload.type,
          deviceInfo: action.payload.deviceInfo,
          comments: [],
          files: []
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

    case ADD_COMMENT_TEXT:
      return {
        ...state,
        captured: {
          ...state.captured,
          comments: action.payload,
        },
      };

    case Add_COMMENT_FILE:
      return {
        ...state,
        captured: {
          ...state.captured,
          files: action.payload,
        },
      };

    case CLEAR_DEVTOOLS:
      return {
        ...state,
        devTools: {},
      };

    case REMOVE_SPECIFIC_TAB_DEVTOOLS:
      const updatedDevtools = { ...state.devTools };
      delete updatedDevtools[action.payload];

      return {
        ...state,
        devTools: updatedDevtools,
      };

    case SET_TAB_INFO:
      return {
        ...state,
        devTools: {
          ...state.devTools,
          [action.payload.tabId]: {
            ...(state.devTools?.[action.payload.tabId] || {}),
            tabInfo: [
              ...(state.devTools?.[action.payload.tabId]?.tabInfo || []),
              action.payload.tabInfo,
            ],
          },
        },
      };

    case DEVTOOL_ACTIONS:
      const updatedActions = filteredDevtools(
        state,
        state.devTools?.[action.payload.tabId]?.actions,
        action.payload.duration || 5
      );
      return {
        ...state,
        devTools: {
          ...state.devTools,
          [action.payload.tabId]: {
            ...(state.devTools?.[action.payload.tabId] || {}),
            actions: [...(updatedActions || []), action.payload.action],
          },
        },
      };

    case DEVTOOL_CONSOLES:
      const updatedConsoles = filteredDevtools(
        state,
        state.devTools?.[action.payload.tabId]?.consoles,
        action.payload.duration || 5
      );

      return {
        ...state,
        devTools: {
          ...state.devTools,
          [action.payload.tabId]: {
            ...(state.devTools?.[action.payload.tabId] || {}),
            consoles: [...(updatedConsoles || []), action.payload.console],
          },
        },
      };

    case DEVTOOL_NETWORKS:
      const updatedNetworks = filteredDevtools(
        state,
        action.payload.network,
        action.payload.duration || 5
      );
      return {
        ...state,
        devTools: {
          ...state.devTools,
          [action.payload.tabId]: {
            ...(state.devTools?.[action.payload.tabId] || {}),
            networks: updatedNetworks,
          },
        },
      };

    case UPDATE_DEVTOOLS:
      return {
        ...state,
        devTools: action.payload,
      };

    case ASSIGN_PROJECT:
      return {
        ...state,

        captured: { ...state.captured, projectId: action.payload },
      };

    case ASSIGN_TAG:
      return {
        ...state,
        captured: { ...state.captured, tagIds: action.payload },
      };

    case ASSIGN_TITLE:
      return {
        ...state,
        captured: { ...state.captured, title: action.payload },
      };

    case ASSIGN_IS_PUBLIC:
      return {
        ...state,
        captured: { ...state.captured, isPublic: action.payload },
      };

    case CLEANUP_INSTANT_REPLAY_EVENTS:
      // Periodic cleanup of old events to prevent memory bloat
      return {
        ...state,
        instantReplays: {
          ...state.instantReplays,
          [action.payload.tabId]: action.payload.events,
        },
      };

    default:
      return state;
  }
}

export default appReducer;
