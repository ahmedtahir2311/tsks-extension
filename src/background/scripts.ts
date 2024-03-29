import {
  clearConsoles,
  clearNetworkRequests,
  clearTabs,
  clearUserActions,
  setRecordingTabId,
} from '../store/actions';
import store from '../store/store';
import {
  captureNetworkRequests,
  removeNetworkRequestListeners,
} from './listeners';

let networkListeners = {};

export function startDevtoolsCapture(tabId, url) {
  store.dispatch(setRecordingTabId(null));
  store.dispatch(clearConsoles());
  store.dispatch(clearNetworkRequests());
  store.dispatch(clearUserActions());
  store.dispatch(setRecordingTabId(tabId));
  networkListeners = captureNetworkRequests(url);
  chrome.tabs.sendMessage(tabId, { action: 'startDevtoolsCapture' });
}

export function stopDevtoolsCapture(tabId) {
  removeNetworkRequestListeners(networkListeners);
  chrome.tabs.sendMessage(tabId, { action: 'stopDevtoolsCapture' });
}
