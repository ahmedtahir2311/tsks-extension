//check if the tab is allowed for instantReplay

import localStorage from "../../utils/localstorage";
import instantReplay, {
  startInstantReplay,
  stopInstantRecording,
} from "../services/instant-replay";

//boolean if the instant Replay is Allow for a url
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

//on changing the Extension Settings
const checkInstantRecordOnSettingUpdate = async () => {
  try {
    const query = { active: true, currentWindow: true };
    chrome.tabs.query(query, (tabs) => {
      const activeTabId = tabs[0].id;
      shouldStartInstantReplay(activeTabId);
    });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

export { shouldStartInstantReplay, checkInstantRecordOnSettingUpdate };
