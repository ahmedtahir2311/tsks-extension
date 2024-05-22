/**
 *
 * Fires when the active tab in a window changes. Note that the tab's URL may not be set at the time this event fired,
 * but you can listen to onUpdated events so as to be notified when a URL is set.
 *
 */

import { NO_GO_SITES } from '../../../constants/secrets';
import store from '../../../store/store';
import {
  getAndStoreBasicData,
  injectContentScript,
} from '../../helper-functions';
import { startDevtoolsCapture } from '../../scripts';

export default async function (tab) {
  const activeTab = await chrome.tabs.get(tab.tabId);
  const isNoGo = NO_GO_SITES.find((site) => activeTab.url.startsWith(site));

  if (activeTab.url && !isNoGo) {
    injectContentScript(tab.tabId);
    await getAndStoreBasicData();
  }

  if (store.getState().isScreenCaptureOn) {
    if (
      store.getState().recordingMode === 'desktopRecording' &&
      !(isNoGo || activeTab.url === '')
    ) {
      startDevtoolsCapture(activeTab.id, null);
    }
  }
}
