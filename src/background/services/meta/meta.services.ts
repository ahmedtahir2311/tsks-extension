import { setInitiatorTabId } from '../../../store/actions';
import store from '../../../store/store';

export async function setInitiatorTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const activeTab = tabs[0];
  if (!activeTab) {
    return null;
  }
  store.dispatch(setInitiatorTabId(activeTab?.id));

  return activeTab?.id;
}
