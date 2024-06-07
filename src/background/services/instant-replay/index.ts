import { recordNewEvent } from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";

export const startInstantReplay = async (tabId) => {
  try {
    await chrome.tabs.sendMessage(tabId, {
      action: "startInstantRecording",
    });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};
export const stopInstantRecording = async (tabId) => {
  try {
    await chrome.tabs.sendMessage(tabId, {
      action: "stopInstantRecording",
    });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

const recordInstantReplayEvent = async (request, sender) => {
  const settings: any = await localStorage.get("settings");

  const { replayDuration } = settings;

  store.dispatch(recordNewEvent(request.event, sender.tab.id, replayDuration));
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
