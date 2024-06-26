/**
 *
 * Fired when a tab is updated.
 *
 */

import { NO_GO_SITES } from "../../../constants/secrets";
import store from "../../../store/store";
import {
  injectContentScript,
  shouldRecordDevTools,
} from "../../helper-functions";
import { startDevtoolsCapture } from "../../scripts";

export default async function (tabId, changeInfo, tab) {
  const isNoGo = NO_GO_SITES.find((site) => tab.url.startsWith(site));

  if (
    changeInfo.status === "complete" &&
    tab.url &&
    !(isNoGo || tab.url === "")
  ) {
    await injectContentScript(tabId);
    chrome.tabs
      .sendMessage(tabId, {
        action: "onActivateTab",
      })
      .then(() => {
        console.log("sent message to check for extension State");
      });
  }

  // todo: check would be made to see if instant replay is on and user has added the website in URL
  const shouldRecord = await shouldRecordDevTools(tabId);
  if (shouldRecord) {
    !store.getState().recording.isPaused && startDevtoolsCapture(tabId);
  }
}
