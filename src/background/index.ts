import store, { observeStore } from "../store/store";
import listeners from "./listeners/index";

listeners();

// Function to select parts of the state
const selectExtensionState = (state) => state.extensionState;
const selectIsMuted = (state) => state.recording.isMuted;
const selectIsCamOn = (state) => state.recording.showCam;
const selectIsPaused = (state) => state.recording.isPaused;
const selectIsFloatingToolbar = (state) => state.recording.isFloatingToolbar;
console.log("selectIsFloatingToolbar In BG", selectIsFloatingToolbar)

// Observe store and broadcast updates to the popup and content script
observeStore(store, selectExtensionState, (extensionState) => {
  const initiatorTabId = store?.getState()?.initiatorTabId;
  if (initiatorTabId)
    handleChange({
      tabId: initiatorTabId,
      type: "extensionState",
      newState: extensionState,
    });
});

observeStore(store, selectIsMuted, (isMuted) => {
  const initiatorTabId = store?.getState()?.initiatorTabId;
  if (initiatorTabId) handleChange({ type: "isMuted", newState: isMuted });
});
observeStore(store, selectIsCamOn, (showCam) => {
  const initiatorTabId = store?.getState()?.initiatorTabId;
  if (initiatorTabId) handleChange({ type: "showCam", newState: showCam });
});

observeStore(store, selectIsPaused, (isPaused) => {
  const initiatorTabId = store?.getState()?.initiatorTabId;
  if (initiatorTabId) handleChange({ type: "isPaused", newState: isPaused });
});

// observeStore(store, selectIsFloatingToolbar, (isFloatingToolbar) => {
//   console.log("selectIsFloatingToolbar In BG observer", selectIsFloatingToolbar)
//   const initiatorTabId = store?.getState()?.initiatorTabId;
//   console.log("initiatorTabId in ", initiatorTabId) 
//   console.log("isFloatingToolbar in BE bro", isFloatingToolbar);
//   if (initiatorTabId) handleChange({ type: "isFloatingToolbar", newState: isFloatingToolbar });
// });

const handleChange = ({ type, tabId = null, newState }) => {
  console.log("handleChange In BG", type, tabId, newState)
  const isPaused = store.getState().recording.isPaused;
  const showCam = store.getState().recording.showCam;
  const isMuted = store.getState().recording.isMuted;
  const isFloatingToolbar = store.getState().recording.isFloatingToolbar;

  const oldStates = {
    isPaused,
    showCam,
    isMuted,
    isFloatingToolbar,
  }
  console.log("oldStates In BG", oldStates)
  switch (type) {
    case "extensionState":
      broadcast(type, newState, tabId);
      break;
    case "isMuted":
      broadcast("toolbarChange", { ...oldStates, isMuted: newState});
      break;
    case "showCam":
      broadcast("toolbarChange", { ...oldStates, showCam: newState });
      break;
    case "isPaused":
      broadcast("toolbarChange", { ...oldStates, isPaused: newState });
      break;
    case "isFloatingToolbar":
      console.log("goonna brodacast new value handleChange", newState)
      broadcast("toolbarChange", { ...oldStates, isFloatingToolbar: newState });
      break;
    // Add other cases here if needed
    default:
      // Optional: handle cases where `type` doesn't match any case
      console.warn(`Unhandled type: ${type}`);
      break;
  }
};

const broadcast = (action, state, tabId = null) => {
  if (tabId) {
    chrome.tabs.sendMessage(tabId, {
      action,
      state,
    });
    chrome.runtime.sendMessage({
      action,
      state,
    });
  } else {
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        chrome.tabs.sendMessage(tab.id, {
          action,
          ...state,
        });
        chrome.runtime.sendMessage({
          action,
          ...state,
        });
      });
    });
  }
};
