import { setInitiatorTabId } from "../../../store/actions";
import store from "../../../store/store";
import { getLocation } from "../../helper-functions";

export async function setInitiatorTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const activeTab = tabs[0];
  if (!activeTab) {
    return null;
  }
  store.dispatch(setInitiatorTabId(activeTab?.id));

  return activeTab?.id;
}
export async function getDeviceInfo() {
  try {
    const deviceInfo = store.getState().captured.deviceInfo;

    const location = await getLocation();

    return { ...deviceInfo, location };
  } catch (error) {
    console.error(error);
    return {};
  }
}
