/**
 *
 * Fired when a tab is closed.
 *
 */

import store from '../../../store/store';
import { stopDevtoolsCapture } from '../../scripts';

export default async function (tabId) {
  const recordingTabId = store.getState().recordingTabId;
  const mode = store.getState().recordingMode;
  if (recordingTabId === tabId && mode === 'tabRecording') {
    stopDevtoolsCapture(tabId);
    chrome.runtime.sendMessage({
      type: 'discard-recording',
      target: 'offscreen',
    });
  }
}
