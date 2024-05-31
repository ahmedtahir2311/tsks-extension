/**
 *
 * Fires when the active tab in a window changes. Note that the tab's URL may not be set at the time this event fired,
 * but you can listen to onUpdated events so as to be notified when a URL is set.
 *
 */

import { NO_GO_SITES } from "../../../constants/secrets";
import store from "../../../store/store";
import { injectContentScript } from "../../helper-functions";
import { startDevtoolsCapture } from "../../scripts";

export default async function (tab) {
  const activeTab = await chrome.tabs.get(tab.tabId);
  const isNoGo = NO_GO_SITES.find((site) => activeTab.url.startsWith(site));

  if (activeTab.url && !isNoGo) {
    injectContentScript(tab.tabId);
  }

  if (store.getState().recording.isRecording) {
    console.log("onActivate called", {
      tabId: activeTab.id,
      isRecording: store.getState().recording.isRecording,
      mode: store.getState().recording.mode,
    });
    if (
      store.getState().recording.mode === "fullScreen" &&
      // todo: check would be made to see if instant replay is on and user has added the website in URL
      !(isNoGo || activeTab.url === "")
    ) {
      chrome.tabs.sendMessage(tab.tabId, {
        action: "onActivateTab",
      });
      console.log("sending Message");

      startDevtoolsCapture(activeTab.id);
    }
  }
}
