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
} from './actions';

const initialState = {
  isScreenCaptureOn: false,
  recordingTabId: null,
  networkRequests: [],
  userActions: [],
  consoles: [],
  tabs: [],
};

function appReducer(state = initialState, action) {
  switch (action.type) {
    case SET_SCREEN_CAPTURE_ON:
      return {
        ...state,
        isScreenCaptureOn: action.payload,
      };
    case SET_RECORDING_TAB_ID:
      return {
        ...state,
        recordingTabId: action.payload,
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
    default:
      return state;
  }
}

export default appReducer;
