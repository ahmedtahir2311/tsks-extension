import {
  finishInstantReplay,
  finishRecording,
  recordNewEvent,
} from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import { getGeneralInfo } from "../../helper-functions";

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
  try {
    const tabId = store.getState().instantInitiatorTabId;
    const allEvents = store.getState().instantReplays?.[tabId] || [];
    const devtools = store.getState().devTools;

    const settings: any = (await localStorage.get("settings")) || {};
    const now = Date.now();
    const replayDuration = settings?.replayDuration;
    const replayDurationEvents =
      allEvents?.filter(
        (event) =>
          event?.timestamp &&
          now - event.timestamp <= replayDuration * 60 * 1000
      ) || [];

    const instantPreview = await chrome.tabs.captureVisibleTab({
      format: "png",
    });

    const deviceInfo = await getGeneralInfo(tabId);
    //todo: should make a Scenerio to Display instant-repay Model
    store.dispatch(
      finishInstantReplay(replayDurationEvents, deviceInfo, instantPreview)
    );
    chrome.tabs.sendMessage(tabId, {
      action: "showInstantReplayPlayer",
    });
  } catch (error) {
    console.error("No tab is Active ", error);
  }
};

export default {
  recordInstantReplayEvent,
  startInstantReplay,
};
