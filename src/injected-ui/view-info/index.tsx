import React, { useEffect, useState } from 'react';
import { ImageEditor } from '../../components';
import BasePlayer from '../../components/base-player';
import { VideoPlayerEnum } from '../../enums/VideoPlayer.enum';
import '../../assets/extension-main.css';
import { ModalActionEnum } from '../../enums/ModalActionEnum.enum';
import { ModeEnum } from '../../enums/ModeEnums.enum';
import TestImage from '../../assets/images/dummyImage.png';
import TestVideo from '../../assets/videos/dummyVideo.mp4';
import instantReplayArray from '../../InstantReplay';

interface ViewInfoProps {
  type: string;
  data: string | any;
  onSaveImage?: (value: string) => void;
  onTrim?: any;
  customComponent?: React.ReactNode;
}

const ViewInfo = ({
  type,
  data,
  onSaveImage,
  onTrim,
  customComponent,
}: ViewInfoProps) => {
  const [base64Image, setBase64Image] = useState<string>('');

  useEffect(() => {
    if (type === ModalActionEnum.CAPTURE_SCREENSHOT) {
      const timeout = setTimeout(() => {
        if (import.meta.env.MODE === ModeEnum.INJECTED_UI) {
          setBase64Image(TestImage);
        } else {
          setBase64Image(data);
        }
      }, 500);

      return () => clearTimeout(timeout);
    }
  }, [type, data]);

  const renderContent = {
    [ModalActionEnum.CAPTURE_SCREENSHOT]: (
      <>
        <ImageEditor
          base64Image={base64Image}
          onSave={(val: string) => onSaveImage(val)}
        />
      </>
    ),
    [ModalActionEnum.SCREEN_RECORDING]: (
      <div style={{ flex: 1, height: '100%' }}>
        <BasePlayer
          type={VideoPlayerEnum.VIDEO}
          onTrimChange={(vals: []) => onTrim(vals)}
          source={
            Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI)
              ? TestVideo
              : data
          }
        />
      </div>
    ),
    [ModalActionEnum.PLAY_INSTANT_REPLAYS]: (
      <BasePlayer
        type={VideoPlayerEnum.INSTANT_REPLAY}
        source={
          Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI)
            ? instantReplayArray
            : data
        }
      />
    ),
    default: <></>,
  };

  return (
    <>
      <div>
        {renderContent[type] || renderContent.default} {customComponent}
      </div>
    </>
  );
};

export default ViewInfo;
