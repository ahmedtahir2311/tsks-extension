import { startCountdown } from '../../delay';
import { setInitiatorTab } from '../../meta/meta.services';

export const startScreenRecording = async (request, sender) => {
  try {
    const initiatorTabId: any = await setInitiatorTab();

    await startCountdown(initiatorTabId, 3);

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

    //@ts-ignore
    const streamId = await chrome.tabCapture.getMediaStreamId({
      targetTabId: initiatorTabId,
    });

    chrome.runtime.sendMessage({
      type: 'start-recording',
      target: 'offscreen',
      data: streamId,
      enableAudio: request.data.enableAudio,
      activeTabId: initiatorTabId,
    });
  } catch (error) {
    console.error('Error in startScreenRecording', error);
  }
};
