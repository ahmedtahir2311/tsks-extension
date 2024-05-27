import { useState } from 'react';

import CaptureScreenshot from '../../components/capture-screenshot';
import ScreenRecording from '../../components/screen-recording';
import InstantReplay from '../../components/instant-replay';

import { ExtensionSettingsTypes } from '../../../types/extension-data-types';
import { ExtensionWrapper } from '../../../components';

export interface HomeProps {
  extensionSetting: ExtensionSettingsTypes;
  onUrlAddition: () => void;
  isSelecting?: boolean;
}

const Home = ({ extensionSetting, onUrlAddition }: HomeProps) => {
  const [isSelecting, setIsSelecting] = useState(false);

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
