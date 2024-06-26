/**
 *
 * Fired when a tab is closed.
 *
 */

import { setInitialState, setInitiatorTabId } from "../../../store/actions";
import store from "../../../store/store";
import { stopDevtoolsCapture } from "../../scripts";

export default async function (tabId) {
  const initiatorTabId = store.getState().initiatorTabId;
  const mode = store.getState().recording.mode;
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
    stopDevtoolsCapture(tabId, true);
  }
}
