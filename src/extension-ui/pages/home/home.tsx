// Main Home File for extension which use components folder
import CaptureScreenshot from "../../components/capture-screenshot";
import ScreenRecording from "../../components/screen-recording";
import InstantReplay from "../../components/instant-replay";

import { ExtensionSettingsTypes } from "../../../types/extension-data-types";
import { ExtensionWrapper } from "../../../components";
import { useSearchParams } from "react-router-dom";

export interface HomeProps {
  extensionSetting: ExtensionSettingsTypes;
  onUrlAddition: () => void;
  isSelecting?: boolean;
}

const Home = ({ extensionSetting, onUrlAddition }: HomeProps) => {
  const [searchParams] = useSearchParams();

  const isSelecting =
    searchParams.get("capturing") || searchParams.get("selecting");

  return (
    <ExtensionWrapper>
      <CaptureScreenshot isSelecting={!!isSelecting} />
      <ScreenRecording isSelecting={!!isSelecting} />
      <InstantReplay
        isSelecting={!!isSelecting}
        onUrlAddition={onUrlAddition}
        extensionSetting={extensionSetting}
      />
    </ExtensionWrapper>
  );
};

export default Home;
