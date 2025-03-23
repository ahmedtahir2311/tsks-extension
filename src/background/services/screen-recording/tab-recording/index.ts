import {
  setAudioForRecording,
  setDelayAndType,
  toggleCam,
} from "../../../../store/actions";
import store from "../../../../store/store";
import { ensureOffscreenDocument } from "../../../helpers/off-screen";
import { startCountdown } from "../../delay";
import { setInitiatorTab } from "../../meta/meta.services";

export const startScreenRecording = async (request, sender) => {
  try {
    const initiatorTabId: any = await setInitiatorTab();

    store.dispatch(
      setDelayAndType({
        value: 3,
        type: "video",
      })
    );
    store.dispatch(setAudioForRecording(!request.data.enableAudio));
    console.log('request.data.showCam: ', request.data.showCam);
    store.dispatch(toggleCam(request.data.showCam));

    await startCountdown(initiatorTabId, 3);
    await ensureOffscreenDocument(
      async () => {
        try {
          //@ts-ignore
          const streamId = await chrome.tabCapture.getMediaStreamId({
            targetTabId: initiatorTabId,
          });

          chrome.runtime.sendMessage({
            type: "start-recording",
            target: "offscreen",
            data: streamId,
            enableAudio: request.data.enableAudio,
            activeTabId: initiatorTabId,
          });
        } catch (error) {
          console.error("Error in CallBack", error);
        }
      },
      {
        reasons: ["USER_MEDIA"],
        justification: "Recording from chrome.tabCapture API",
      }
    );
  } catch (error) {
    console.error("Error in startScreenRecording", error);
  }
};
