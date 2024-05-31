import { setDelayAndType } from "../../../../store/actions";
import store from "../../../../store/store";
import localStorage from "../../../../utils/localstorage";
import { ensureOffscreenDocument } from "../../../helpers/off-screen";
import { setInitiatorTab } from "../../meta/meta.services";

export const startFullScreenRecording = async (request, sender) => {
  try {
    await setInitiatorTab(); // this is Optional Taking,

    store.dispatch(
      setDelayAndType({
        value: 0,
        type: "video",
      })
    );

    // const enableAudio = await localStorage.get("audio");

    //TODO , NOTE :   DO we need to store the Audio info , so when the Dev-toolbar is open it should always be equal to the value,like if i gave permission to the

    await ensureOffscreenDocument(
      async () => {
        try {
          //@ts-ignore
          chrome.runtime.sendMessage({
            type: "start-desktop-recording",
            target: "offscreen",
            enableAudio: request.data.enableAudio,
          });
        } catch (error) {
          console.error("Error in start-desktop-recording ", error);
        }
      },
      {
        reasons: ["USER_MEDIA"],
        justification: "Recording from chrome.tabCapture API",
      }
    );
  } catch (error) {
    console.error("Error in starting full screen recording: ", error);
  }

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
};
