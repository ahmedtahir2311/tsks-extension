import store, { observeStore } from "../store/store";
import listeners from "./listeners/index";

listeners();

// store.subscribe(() => console.log(store.getState()));

// Function to select parts of the state
const selectExtensionState = (state) => state.extensionState;
const selectIsMuted = (state) => state.recording.isMuted;
const selectIsPaused = (state) => state.recording.isPaused;

// Observe store and broadcast updates to the popup and content script
observeStore(store, selectExtensionState, (extensionState) => {
  console.log("observe extension state");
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

observeStore(store, selectIsPaused, (isPaused) => {
  const initiatorTabId = store?.getState()?.initiatorTabId;
  if (initiatorTabId) handleChange({ type: "isPaused", newState: isPaused });
});

const handleChange = ({ type, tabId = null, newState }) => {
  switch (type) {
    case "extensionState":
      broadcast(type, newState, tabId);
      break;
    case "isMuted":
      const isPaused = store.getState().recording.isPaused;
      broadcast("toolbarChange", { isPaused, isMuted: newState });
      break;
    case "isPaused":
      const isMuted = store.getState().recording.isMuted;
      broadcast("toolbarChange", { isPaused: newState, isMuted });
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
