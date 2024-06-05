/**
 *
 * Fired when a tab is updated.
 *
 */

import { NO_GO_SITES } from "../../../constants/secrets";
import { updateExtensionState } from "../../../store/actions";
import store from "../../../store/store";
import {
  injectContentScript,
  shouldRecordDevTools,
} from "../../helper-functions";
import { startDevtoolsCapture, stopDevtoolsCapture } from "../../scripts";

export default async function (tabId, changeInfo, tab) {
  const isNoGo = NO_GO_SITES.find((site) => tab.url.startsWith(site));
  // todo: check would be made to see if instant replay is on and user has added the website in URL
  if (shouldRecordDevTools(tabId)) {
    !store.getState().recording.isPaused && startDevtoolsCapture(tabId);
  }
  if (
    changeInfo.status === "complete" &&
    tab.url &&
    !(isNoGo || tab.url === "")
  ) {
    injectContentScript(tabId);
  }
}
