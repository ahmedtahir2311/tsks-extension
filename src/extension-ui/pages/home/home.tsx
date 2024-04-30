import CaptureScreenshot from "../../components/capture-screenshot";
import ScreenRecording from "../../components/screen-recording";
import InstantReplay from "../../components/instant-replay";

import { ExtensionSettingsTypes } from "../../../types/extension-data-types";
import { ExtensionWrapper } from "../../../components";
import { useEffect, useState } from "react";
import { reduxStore } from "../../../utils/redux-store.util";
import { useNavigate } from "react-router-dom";

export interface HomeProps {
  extensionSetting: ExtensionSettingsTypes;
  onUrlAddition: () => void;
  isSelecting?: boolean;
}

const Home = ({ extensionSetting, onUrlAddition }: HomeProps) => {
  const [isSelecting, setIsSelecting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const capturingState = await reduxStore.getStates("capturingState");
      const {
        isSelecting,
        isDelayed,
        isCaptured,
        isRecording,
        isPaused,
        isRecorded,
      } = capturingState;
      if (isSelecting) {
        setIsSelecting(true);
      }
      if (isDelayed || isCaptured || isRecording || isPaused || isRecorded) {
        navigate("/extension-capturing");
      }
    })();
  }, []);

  return (
    <ExtensionWrapper>
      <CaptureScreenshot
        isSelecting={isSelecting}
        setSelecting={setIsSelecting}
      />
      <ScreenRecording isSelecting={isSelecting} />
      <InstantReplay
        isSelecting={isSelecting}
        onUrlAddition={onUrlAddition}
        extensionSetting={extensionSetting}
      />
    </ExtensionWrapper>
  );
};

export default Home;
