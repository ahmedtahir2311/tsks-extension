/**
 *
 * Fired when a tab is updated.
 *
 */

import store from '../../../store/store';
import {
  getAndStoreBasicData,
  injectContentScript,
} from '../../helper-functions';
import { startDevtoolsCapture } from '../../scripts';

export default async function (tabId, changeInfo, tab) {
  if (changeInfo.status === 'complete') getAndStoreBasicData(true);
  if (store.getState().recording.isRecording) {
    startDevtoolsCapture(tabId);
  }
  if (
    changeInfo.status === 'complete' &&
    tab.url &&
    !tab.url.startsWith('chrome://') &&
    !tab.url?.startsWith('https://chrome.google.com/webstore')
  ) {
    injectContentScript(tabId);
  }
}
