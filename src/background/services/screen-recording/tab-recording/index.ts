import { capturingState } from '../../../../store/actions';

import store from '../../../../store/store';
import localStorage from '../../../../utils/localstorage';

export const startScreenRecording = (request, sender) => {
  let recordingTabId = 0;
  chrome.tabs.query(
    { active: true, currentWindow: true },
    async function (tabs) {
      store.dispatch(
        capturingState({
          captureTabId: tabs[0].id,
          isDelayed: true,
          delay: 3,
          type: 'Recording',
        })
      );

      recordingTabId = tabs[0].id;

      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'startRecordingTimer',
      });
    }
  );
  setTimeout(async () => {
    //@ts-ignore
    const existingContexts = await chrome.runtime.getContexts({});
    const offscreenDocument = existingContexts.find(
      (c) => c.contextType === 'OFFSCREEN_DOCUMENT'
    );
    if (!offscreenDocument) {
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        //@ts-ignore
        reasons: ['USER_MEDIA'],
        justification: 'Recording from chrome.tabCapture API',
      });
    }

    // Get the ID of the active tab dynamically
    chrome.tabs.query(
      {},
      // { active: true, currentWindow: true },
      async function (tabs) {
        if (tabs.length > 0 && recordingTabId) {
          const activeTabId = recordingTabId;

          //@ts-ignore
          const streamId = await chrome.tabCapture.getMediaStreamId({
            targetTabId: activeTabId,
          });
          const enableAudio = await localStorage.get('audio');
          chrome.runtime.sendMessage({
            type: 'start-recording',
            target: 'offscreen',
            data: streamId,
            enableAudio,
            activeTabId: activeTabId,
          });
        } else {
          console.log('No active tabs found.', recordingTabId);
        }
      }
    );
  }, 3000);
};
