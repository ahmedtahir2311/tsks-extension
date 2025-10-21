import {
  finishInstantReplay,
  recordNewEvent,
  deleteTabEvents,
} from "../../../store/actions";
import store from "../../../store/store";
import localStorage from "../../../utils/localstorage";
import { getGeneralInfo } from "../../helper-functions";
import { setInstantInitiatorTab } from "../meta/meta.services";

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
    const tab = await chrome.tabs.query({ active: true, currentWindow: true });

    const tabId = tab[0]?.id;
    //should Set instant-replay-initiator tabId
    setInstantInitiatorTab(tabId);
    if (!tabId) {
      console.error("No tab is Active");
      return;
    }
    const allEvents = store.getState().instantReplays?.[tabId] || [];

    const settings: any = (await localStorage.get("settings")) || {};
    const now = Date.now();
    const replayDuration = settings?.replayDuration;
    const replayDurationEvents =
      allEvents?.filter(
        (event) =>
          event?.timestamp &&
          now - event.timestamp <= replayDuration * 60 * 1000
      ) || [];

      await new Promise((resolve) => setTimeout(resolve, 1100)); 

    const instantPreview = await chrome.tabs.captureVisibleTab({
      format: "png",
    });

    const deviceInfo = await getGeneralInfo(tabId);

    //todo: should make a Scenerio to Display instant-repay Model
    if (replayDurationEvents?.length) {
      store.dispatch(
        finishInstantReplay(replayDurationEvents, deviceInfo, instantPreview)
      );
      return chrome.tabs.sendMessage(tabId, {
        action: "showInstantReplayPlayer",
      });
    } else {
      console.error("Not Enough event to display");
      return chrome.tabs.sendMessage(tabId, {
        action: "toaster",
        type: "error",
        message: "Not Enough event to display",
      });
    }
  } catch (error) {
    console.error("No tab is Active ", error);
  }
};

export const removeReplayEventsForTab = (tabId) => {
  try {
    if (!tabId || tabId === -1) return;

    const instantReplays = store.getState().instantReplays;
    if (!instantReplays[tabId]) return;
    delete instantReplays[tabId];

    store.dispatch(deleteTabEvents({ tabId }));
  } catch (error) {
    console.error("Error Removing replay Events", error);
  }
};

export default {
  recordInstantReplayEvent,
  startInstantReplay,
};
