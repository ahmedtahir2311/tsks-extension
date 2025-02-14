/**
 *
 * Fired when a tab is closed.
 *
 */

import { setInitialState, setInitiatorTabId } from "../../../store/actions";
import store from "../../../store/store";
import { stopDevtoolsCapture } from "../../scripts";
import { removeSpecificTabDevtools } from "../../services/devtools";
import { removeReplayEventsForTab } from "../../services/instant-replay";

export default async function (tabId) {
  console.log("onremoved")
  const initiatorTabId = store.getState().initiatorTabId;
  const mode = store.getState().recording.mode;
  unregisterContentScript(tabId);
  removeReplayEventsForTab(tabId);
  if (initiatorTabId === tabId && mode === "currentTab") {
    stopDevtoolsCapture(tabId, true);
    store.dispatch(setInitiatorTabId(null));
    //on removing, redux is Emptied
    store.dispatch(setInitialState());
    chrome.runtime.sendMessage({
      type: "discard-recording",
      target: "offscreen",
    });
  } else {
    await stopDevtoolsCapture(tabId, true);
    removeSpecificTabDevtools(tabId);
  }
}

async function unregisterContentScript(tabId) {
  try {
    const scripts = await chrome.scripting.getRegisteredContentScripts();

    const scriptId = `crosscheck-devtools-script-${tabId}`;

    // Check if our content script is already registered
    const isScriptRegistered = scripts.some((script) => script.id === scriptId);
    if (isScriptRegistered) {
      await chrome.scripting.unregisterContentScripts({ ids: [scriptId] });
      console.log("Content script unregistered successfully");
    }
  } catch (err) {
    console.warn("Failed to unregister content script", err);
  }
}
