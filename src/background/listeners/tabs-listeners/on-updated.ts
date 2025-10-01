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
  console.log("on updated");
  console.log("on updated tab", tab);
  console.log("on updated tabId", tabId);
  console.log("on updated changeInfo", changeInfo);
  const isNoGo = NO_GO_SITES.find((site) => tab.url.startsWith(site));

  if (
    changeInfo.status === "complete" &&
    tab.url &&
    !(isNoGo || tab.url === "")
  ) {
    await injectContentScript(tabId);
    chrome.tabs.sendMessage(tabId, {
      action: "onActivateTab",
    });
  }

  // todo: check would be made to see if instant replay is on and user has added the website in URL
  const shouldRecord = await shouldRecordDevTools(tabId);
  if (shouldRecord) {
    !store.getState().recording.isPaused && startDevtoolsCapture(tabId);
  }
}
