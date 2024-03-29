import {
  clearConsoles,
  clearNetworkRequests,
  clearUserActions,
  setRecordingStartTime,
  setRecordingTabId,
  setScreenCaptureOn,
} from '../store/actions';
import store from '../store/store';
import {
  captureNetworkRequests,
  removeNetworkRequestListeners,
} from './listeners';

let networkListeners = {};

export function startDevtoolsCapture(tabId) {
  if (!store.getState().isScreenCaptureOn) {
    store.dispatch(setScreenCaptureOn(true));
    store.dispatch(setRecordingTabId(null));
    store.dispatch(clearConsoles());
    store.dispatch(clearNetworkRequests());
    store.dispatch(clearUserActions());
    networkListeners = captureNetworkRequests();
  }

  store.dispatch(setRecordingTabId(tabId));
  chrome.tabs.sendMessage(tabId, {
    action: 'recordingStarted',
    data: {
      startTime: store.getState().recordingStartTime,
      pauseTimes: store.getState().pauseTimes,
      resumeTimes: store.getState().resumeTimes,
    },
  });
  chrome.tabs.sendMessage(tabId, { action: 'startDevtoolsCapture' });
}

export function stopDevtoolsCapture(tabId) {
  removeNetworkRequestListeners(networkListeners);
  store.dispatch(setRecordingStartTime(null));
  chrome.tabs.sendMessage(tabId, { action: 'stopDevtoolsCapture' });
}
