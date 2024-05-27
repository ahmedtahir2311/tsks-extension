import store, { observeStore } from '../store/store';
import listeners from './listeners/index';

listeners();

// store.subscribe(() => console.log(store.getState()));

// Function to select parts of the state
const selectExtensionState = (state) => state.extensionState;

// Observe store and broadcast updates to the popup and content script
observeStore(store, selectExtensionState, (extensionState) => {
  const initiatorTabId = store?.getState()?.initiatorTabId;
  if (initiatorTabId)
    broadcast(initiatorTabId, 'extensionState', extensionState);
});

const broadcast = (tabId, action, state) => {
  chrome.tabs.sendMessage(tabId, {
    action,
    state,
  });
  chrome.runtime.sendMessage({
    action,
    state,
  });
};
