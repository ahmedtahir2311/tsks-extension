import {
  setAudioForRecording,
  setDelayAndType,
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

    await startCountdown(initiatorTabId, 3);

    // //@ts-ignore
    // const existingContexts = await chrome.runtime.getContexts({});
    // const offscreenDocument = existingContexts.find(
    //   (c) => c.contextType === "OFFSCREEN_DOCUMENT"
    // );
    // if (!offscreenDocument) {
    //   await chrome.offscreen.createDocument({
    //     url: "offscreen.html",
    //     //@ts-ignore
    //     reasons: ["USER_MEDIA"],
    //     justification: "Recording from chrome.tabCapture API",
    //   });
    // }

    //TODO , NOTE :   DO we need to store the Audio info , so when the Dev-toolbar is open it should always be equal to the value,like if i gave permission to the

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
