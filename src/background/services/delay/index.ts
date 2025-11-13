import {
  setDelayAndType,
  updateExtensionDimension,
  updateExtensionState,
} from '../../../store/actions';
import store from '../../../store/store';

let countdownValue = 3; // TODO: change later
let countdownInterval;
let isPaused = false;
let currentTabId = null;
let currentSelectionDimensions = {};
let currentCountdownValue = 3; // Track the current countdown value

export function getCountDownValue() {
  const delay = store.getState().delay.value;
  return delay || countdownValue;
}

export function getCurrentCountdownValue() {
  return currentCountdownValue;
}
export function getCountDownType() {
  const delayType = store.getState().delay.type;
  return delayType || 'screenshot';
}
export function getDimensions() {
  const dimensions = store.getState()?.dimensions;
  return dimensions || {};
}

export function startCountdown(
  tabId,
  countDownValue = 3, // TODO: change later
  selectionDimensions = {},
  isRecording = false
) {
  currentCountdownValue = countDownValue; // Store the current value globally
  isPaused = false;
  currentTabId = tabId;
  currentSelectionDimensions = selectionDimensions;

  store.dispatch(updateExtensionState('delay'));

  store.dispatch(updateExtensionDimension(selectionDimensions));
  broadcastCountDown(
    currentCountdownValue,
    tabId,
    selectionDimensions,
    isPaused
  );
  clearInterval(countdownInterval);

  return new Promise((resolve) => {
    countdownInterval = setInterval(() => {
      if (!isPaused) {
        currentCountdownValue--;
        if (currentCountdownValue > 0) {
          broadcastCountDown(
            currentCountdownValue,
            tabId,
            selectionDimensions,
            isPaused
          );
        } else {
          clearInterval(countdownInterval);
          broadcastCountDown(0, tabId, selectionDimensions, isPaused);

          store.dispatch(setDelayAndType({ value: 0 }));
          resolve(1); // Resolve the promise when countdown reaches zero
        }
      }
      // If paused, just continue the interval but don't decrement
    }, 1000);
  });
}

const broadcastCountDown = (
  countdownValue,
  tabId,
  selectionDimensions,
  isPaused = false
) => {
  chrome.tabs.sendMessage(tabId, {
    action: 'countDownChange',
    countdownValue,
    selectionDimensions,
    isPaused,
  });
  chrome.runtime.sendMessage({
    action: 'countDownChange',
    countdownValue,
    selectionDimensions,
    isPaused,
  });
};

export function pauseCountdown() {
  isPaused = true;
  if (currentTabId) {
    chrome.tabs.sendMessage(currentTabId, {
      action: 'countDownPaused',
      isPaused: true,
      countdownValue: currentCountdownValue, // Include current countdown value
      selectionDimensions: currentSelectionDimensions,
    });
    chrome.runtime.sendMessage({
      action: 'countDownPaused',
      isPaused: true,
      countdownValue: currentCountdownValue, // Include current countdown value
      selectionDimensions: currentSelectionDimensions,
    });
  }
  return isPaused;
}

export function resumeCountdown() {
  isPaused = false;
  if (currentTabId) {
    chrome.tabs.sendMessage(currentTabId, {
      action: 'countDownResumed',
      isPaused: false,
      countdownValue: currentCountdownValue, // Include current countdown value
      selectionDimensions: currentSelectionDimensions,
    });
    chrome.runtime.sendMessage({
      action: 'countDownResumed',
      isPaused: false,
      countdownValue: currentCountdownValue, // Include current countdown value
      selectionDimensions: currentSelectionDimensions,
    });
  }
  return isPaused;
}

export function toggleCountdown() {
  if (isPaused) {
    return resumeCountdown();
  } else {
    return pauseCountdown();
  }
}
