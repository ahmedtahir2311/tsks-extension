/**
 *
 * Fires when the active tab in a window changes. Note that the tab's URL may not be set at the time this event fired,
 * but you can listen to onUpdated events so as to be notified when a URL is set.
 *
 */

import { NO_GO_SITES } from '../../../constants/secrets';
import store from '../../../store/store';
import {
  getCurrentTabDetails,
  injectContentScript,
} from '../../helper-functions';
import { startDevtoolsCapture } from '../../scripts';
import { userActions } from '../../services/devtools';

export default async function (tab) {
  try {
    const activeTab = await getCurrentTabDetails(tab.tabId);
    if (!activeTab) return;

    // Skip extension pages
    if (activeTab.url && activeTab.url.startsWith('chrome-extension://')) {
      return;
    }

    const isNoGo = NO_GO_SITES.find((site) => activeTab.url.startsWith(site));

    if (activeTab.url && !isNoGo) {
      injectContentScript(tab.tabId);
    }

    if (store.getState().recording.isRecording) {
      if (
        store.getState().recording.mode === 'fullScreen' &&
        // todo: check would be made to see if instant replay is on and user has added the website in URL
        !(isNoGo || activeTab.url === '')
      ) {
        chrome.tabs.sendMessage(activeTab.id, {
          action: 'onActivateTab',
        });

        !store.getState().recording.isPaused &&
          startDevtoolsCapture(activeTab.id);

        userActions(
          {
            details: {
              // @ts-ignore
              event: 'tabSwitch',
              tagName: '',
              // @ts-ignore
              id: '',
              // @ts-ignore
              classNames: '',
              switchedTo: activeTab.url,
              tabTitle: activeTab.title,
            },
          },
          { tab: activeTab }
        );
      }
    }
  } catch (error) {
    console.error('Not able perform action on Activated', error);
  }
}
