//check if the tab is allowed for instantReplay

import localStorage from "../../utils/localstorage";
import {
  startInstantReplay,
  stopInstantRecording,
} from "../services/instant-replay";

const shouldInstantReplayRecord = async (tabUrl: string): Promise<boolean> => {
  try {
    const settings: any = await localStorage.get("settings");

    const {
      instantReplay,
      alwaysEnableUrls,
    }: { instantReplay: boolean; alwaysEnableUrls: string[] } = settings;

    if (!instantReplay) {
      return false;
    } else {
      const isUrlEnabled = alwaysEnableUrls.some((url) =>
        tabUrl.startsWith(url)
      );
      if (isUrlEnabled) {
        return true;
      } else {
        return false;
      }
    }
  } catch (error) {
    console.error(error);
    return false;
  }
};

//should i check for Instant Replay
const shouldStartInstantReplay = async (tabId: number): Promise<boolean> => {
  try {
    const currentTab = await chrome.tabs.get(tabId);

    const isInstantReplay: boolean = await shouldInstantReplayRecord(
      currentTab.url
    );
    if (!isInstantReplay) {
      console.log("i should Not Start Instant Replay as setting is OFF");
      await stopInstantRecording(tabId);

      return false;
    } else {
      return await startInstantReplay(tabId);
    }
  } catch (error) {
    console.error(error);
    return false;
  }
};

export { shouldStartInstantReplay };
