export function startDevtoolsCapture(tabId) {
  chrome.tabs.sendMessage(tabId, { action: 'startDevtoolsCapture' });
}

export function stopDevtoolsCapture(tabId) {
  chrome.tabs.sendMessage(tabId, { action: 'stopDevtoolsCapture' });
}
