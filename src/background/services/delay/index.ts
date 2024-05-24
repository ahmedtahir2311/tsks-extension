let countdownValue = 3;
let countdownInterval;

export function getCountDownValue() {
  return countdownValue;
}

export function startCountdown(tabId, countDownValue = 3) {
  countdownValue = countDownValue;
  clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    if (countdownValue > 0) {
      countdownValue--;
    } else {
      clearInterval(countdownInterval);
    }
    // Broadcast the updated countdown value to all open tabs and popup
    chrome.tabs.sendMessage(tabId, {
      action: 'countDownChange',
      countdownValue,
    });
    chrome.runtime.sendMessage({
      action: 'countDownChange',
      countdownValue,
    });
  }, 1000);
}
