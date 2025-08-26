import { setDelayAndType, updateExtensionDimension, updateExtensionState } from "../../../store/actions";
import store from "../../../store/store";

let countdownValue = 4; // TODO: change later
let countdownInterval;

export function getCountDownValue() {
  const delay = store.getState().delay.value;
  return delay || countdownValue;
}
export function getCountDownType() {
  const delayType = store.getState().delay.type;
  return delayType || "screenshot";
}
export function getDimensions() {
  const dimensions = store.getState()?.dimensions;
  return dimensions || {};
}

export function startCountdown(
  tabId,
  countDownValue = 4, // TODO: change later
  selectionDimensions = {}
) {
  let countdownValue = countDownValue;
  store.dispatch(updateExtensionState("delay"));
  store.dispatch(updateExtensionDimension(selectionDimensions));
  broadcastCountDown(countdownValue, tabId, selectionDimensions);
  clearInterval(countdownInterval);

  return new Promise((resolve) => {
    countdownInterval = setInterval(() => {
      countdownValue--;
      if (countdownValue > 0) {
        broadcastCountDown(countdownValue, tabId, selectionDimensions);
      } else {
        clearInterval(countdownInterval);
        store.dispatch(setDelayAndType({ value: 0 }));
        resolve(1); // Resolve the promise when countdown reaches zero
      }
    }, 1000);
  });
}

const broadcastCountDown = (countdownValue, tabId, selectionDimensions) => {
  chrome.tabs.sendMessage(tabId, {
    action: "countDownChange",
    countdownValue,
    selectionDimensions,
  });
  chrome.runtime.sendMessage({
    action: "countDownChange",
    countdownValue,
    selectionDimensions,
  });
};
