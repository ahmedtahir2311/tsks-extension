//check if the tab is allowed for instantReplay

import store from "../../store/store";
import localStorage from "../../utils/localstorage";
import { getCurrentTabDetails } from "../helper-functions";
import { startDevtoolsCapture, stopDevtoolsCapture } from "../scripts";
import instantReplay, {
  startInstantReplay,
  stopInstantRecording,
} from "../services/instant-replay";
import { setInstantInitiatorTab } from "../services/meta/meta.services";

//boolean if the instant Replay is Allow for a url
const shouldInstantReplayRecord = async (tabUrl: string): Promise<boolean> => {
  try {
    const settings: any = await localStorage.get("settings");

    const {
      instantReplay,
      alwaysEnableUrls,
    }: { instantReplay: boolean; alwaysEnableUrls: string[] } = settings || {};

    if (!instantReplay) {
      return false;
    }

    const isUrlEnabled = alwaysEnableUrls.some((url) => tabUrl.startsWith(url));
    if (isUrlEnabled) {
      return true;
    }

    return false;
  } catch (error) {
    console.error(error);
    return false;
  }
};

//should i check for Instant Replay
const shouldStartInstantReplay = async (tabId: number): Promise<boolean> => {
  try {
    const currentTab = await getCurrentTabDetails(tabId);
    if (!currentTab) return false;

    const state = store.getState();

    const { recording } = state;

    const isInstantReplay: boolean = await shouldInstantReplayRecord(
      currentTab.url
    );

    if (!isInstantReplay) {
      await stopInstantRecording(tabId); // TODO: Maybe we should check if instant recording is running then stop it. otherwise it is triggered even if its already stopped
      if (!recording.isRecording) stopDevtoolsCapture(tabId); // if recording is happening then not to do it
      return false;
    } else {
      if (tabId && tabId !== -1) {
        startDevtoolsCapture(tabId, true);
        return await startInstantReplay(tabId);
      } else {
        console.warn("should Have a tabId  to Start Instant Replay ");
        return false;
      }
    }
  } catch (error) {
    console.error(error);
    return false;
  }
};

//on changing the Extension Settings
const checkInstantRecordOnSettingUpdate = async () => {
  try {
    const query = { active: true, currentWindow: true };
    chrome.tabs.query(query, (tabs) => {
      const activeTabId = tabs[0]?.id;
      if (!activeTabId) return;
      shouldStartInstantReplay(activeTabId);
    });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

const EVENTS_PER_SECOND_ESTIMATE = 200;
const AGGRESSIVE_TRIM_MULTIPLIER = 1.5;
const filterOldEvents = (data: any[], duration = 5) => {
  try {
    if (!data?.length) return [];
    const now = Date.now();
    const maxRecordingTime = duration * 60 * 1000;
    
    // Add event count limit to prevent unbounded growth
    // Max events based on duration: ~200 events/sec is reasonable upper bound
    const maxEvents = duration * 60 * EVENTS_PER_SECOND_ESTIMATE;
    
    // If we're way over the limit, do aggressive trimming
    if (data.length > maxEvents * AGGRESSIVE_TRIM_MULTIPLIER) {
      console.warn(`[InstantReplay] Event buffer overflow: ${data.length} events. Trimming aggressively.`);
      // Keep only the most recent events
      const recentEvents = data.slice(-maxEvents);
      return recentEvents.filter(
        (event) => event?.timestamp && now - event.timestamp <= maxRecordingTime
      );
    }
    
    // Normal time-based filtering
    const updatedEvents =
      data?.filter((event) => {
        return event?.timestamp && now - event.timestamp <= maxRecordingTime;
      }) || [];
    
    // Trim to max events if still over limit
    if (updatedEvents.length > maxEvents) {
      return updatedEvents.slice(-maxEvents);
    }
    
    return updatedEvents;
  } catch (error) {
    console.error(error);
    return [];
  }
};

export {
  shouldInstantReplayRecord,
  shouldStartInstantReplay,
  checkInstantRecordOnSettingUpdate,
  filterOldEvents,
};
