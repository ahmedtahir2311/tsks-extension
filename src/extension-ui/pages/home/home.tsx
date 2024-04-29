import CaptureScreenshot from "../../components/capture-screenshot";
import ScreenRecording from "../../components/screen-recording";
import InstantReplay from "../../components/instant-replay";

import { ExtensionSettingsTypes } from "../../../types/extension-data-types";
import { ExtensionWrapper } from "../../../components";
import { useEffect, useState } from "react";
import { reduxStore } from "../../../utils/redux-store.util";

export interface HomeProps {
  extensionSetting: ExtensionSettingsTypes;
  onUrlAddition: () => void;
}

const Home = ({ extensionSetting, onUrlAddition }: HomeProps) => {
  const [capturingState, setCapturingState] = useState({
    isSelecting: false,

    isDelayed: false,
    isCaptured: false,
    delay: 0,
    type: "",
    URL: "",
  });

  useEffect(() => {
    (async () => {
      const capturingState = await reduxStore.getStates("capturingState");
      setCapturingState(capturingState);
    })();
  }, []);

  return (
    <ExtensionWrapper
      capturingState={capturingState}
      setCapturingState={setCapturingState}
    >
      <CaptureScreenshot
        isSelecting={!!capturingState.isSelecting}
        setSelecting={setCapturingState}
      />
      <ScreenRecording />
      <InstantReplay
        onUrlAddition={onUrlAddition}
        extensionSetting={extensionSetting}
      />
    </ExtensionWrapper>
  );
};

export default Home;
