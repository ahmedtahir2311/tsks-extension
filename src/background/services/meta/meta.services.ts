import { setInitiatorTabId } from "../../../store/actions";
import store from "../../../store/store";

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
  const deviceInfo = store.getState().captured.deviceInfo;

  return deviceInfo;
}
