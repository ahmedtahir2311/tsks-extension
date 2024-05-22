import localStorage from '../../../../utils/localstorage';

export const startFullScreenRecording = async (request, sender) => {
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
  const enableAudio = await localStorage.get('audio');
  chrome.runtime.sendMessage({
    type: 'start-desktop-recording',
    target: 'offscreen',
    enableAudio,
  });
};
