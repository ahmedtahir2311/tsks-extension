import { recordNewEvent } from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";

const startInstantReplay = () => {
  //TODO add a scenerio for having the current tab
  const currentActiveTabId = store.getState()?.delay.value;

  chrome.tabs.sendMessage(currentActiveTabId, {
    action: "instantRecording",
  });
};

const recordInstantReplayEvent = (request, sender) => {
  store.dispatch(recordNewEvent(request.event, sender.tab.id));
};

export const showInstantReplay = async () => {
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      const allEvents = store.getState().instantReplays[tabs[0].id];
      const settings: any = (await localStorage.get("settings")) || {};
      const now = Date.now();
      const replayDuration = settings?.replayDuration;
      const replayDurationEvents =
        allEvents?.filter(
          (event) =>
            event?.timestamp &&
            now - event.timestamp <= replayDuration * 60 * 1000
        ) || [];

      chrome.tabs.sendMessage(tabs[0].id, {
        action: "showInstantReplayPlayer",
        data: replayDurationEvents,
      });
    }
  );
};

export default {
  recordInstantReplayEvent,
  startInstantReplay,
};
