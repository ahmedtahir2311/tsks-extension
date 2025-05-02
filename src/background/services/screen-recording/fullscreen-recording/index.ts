import {
  setAudioForRecording,
  setDelayAndType,
  toggleCam,
} from "../../../../store/actions";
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

    store.dispatch(setAudioForRecording(!request.data.enableAudio));
    store.dispatch(toggleCam(request.data.showCam));


    await ensureOffscreenDocument(
      async () => {
        try {
          //@ts-ignore
          chrome.runtime?.id && chrome.runtime.sendMessage({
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
};
