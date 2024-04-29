import CaptureScreenshot from '../../components/capture-screenshot';
import ScreenRecording from '../../components/screen-recording';
import InstantReplay from '../../components/instant-replay';

import { ExtensionSettingsTypes } from '../../../types/extension-data-types';
import { ExtensionWrapper } from '../../../components';

export interface HomeProps {
  extensionSetting: ExtensionSettingsTypes;
  onUrlAddition: () => void;
}

const Home = ({ extensionSetting, onUrlAddition }: HomeProps) => {
  return (
    <ExtensionWrapper>
      <CaptureScreenshot />
      <ScreenRecording />
      <InstantReplay
        onUrlAddition={onUrlAddition}
        extensionSetting={extensionSetting}
      />
    </ExtensionWrapper>
  );
};

export default Home;
