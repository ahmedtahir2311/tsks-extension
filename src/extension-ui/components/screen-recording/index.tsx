// MAIN POPUP FILE
import {
  startFullScreenRecording,
  startScreenRecording,
} from '../../../common';

import ScreenRecordingIcon from '../../../assets/icons/screen-recording.svg';

import style from './screen-recording.module.scss';
import MicOffIcon from '../../../assets/icons/mic-off-icon';
import { useEffect, useState } from 'react';
import MicOnIcon from '../../../assets/icons/mic-icon';
import Tooltip from '../../../components/tooltip';
import CamOnIcon from '../../../assets/icons/cam-on-icon';
import CamOfIcon from '../../../assets/icons/cam-of-icon';
import store from '../../../store/store';
import { toggleCam } from '../../../store/actions';

const Index = ({ isSelecting }) => {
  const [audioPermission, setAudioPermission] = useState(false);
  const [enableAudio, setEnableAudio] = useState(false);
  const [enableVideo, setEnableVideo] = useState(false);

  const checkMediaPermissions = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      setAudioPermission(true);
      stream.getTracks().forEach((track) => track.stop());
    } catch (error) {
      setAudioPermission(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      try {
        const audioResult = await navigator.permissions.query({
          name: 'microphone' as PermissionName,
        });
        if (audioResult.state === 'granted') {
          setAudioPermission(true);
        }
      } catch (error) {
        await checkMediaPermissions();
      }
    };

    checkPermissions();
  }, []);

  const handleTabRecording = () => {
    startScreenRecording({ enableAudio, showCam: enableVideo });
    window.close();
  };

  const handleFullScreenRecording = () => {
    startFullScreenRecording({ enableAudio, showCam: enableVideo });
    window.close();
  };

  return (
    <div className={`${style.dottedLine} ${isSelecting && style.disabled}`}>
      <div className={style.titleContainer}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <img src={ScreenRecordingIcon} />
          <p>Screen Recording</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginRight: '10px' }}>
          <div
            style={{
              cursor: 'pointer',
              display: isSelecting ? 'none' : 'block',
            }}
            onClick={async () => {
              if (!audioPermission) {
                // Try to request permission directly first
                try {
                  const stream = await navigator.mediaDevices.getUserMedia({
                    audio: true,
                  });
                  stream.getTracks().forEach((track) => track.stop());
                  setAudioPermission(true);
                  setEnableAudio(true);
                } catch (error) {
                  // If direct request fails, redirect to permissions page
                  chrome.tabs.create({
                    url: chrome.runtime.getURL('permissions.html'),
                  });
                }
              } else {
                setEnableAudio(!enableAudio);
              }
            }}
          >
            <Tooltip text={audioPermission && enableAudio ? 'Mute' : 'Unmute'}>
              {audioPermission && enableAudio ? (
                <MicOnIcon isWhite={false} strokeWidth="1.5" />
              ) : (
                <MicOffIcon color="black" strokeWidth="1.5" />
              )}
            </Tooltip>
          </div>
          <div
            style={{
              cursor: 'pointer',
              display: isSelecting ? 'none' : 'block',
            }}
            role="button"
            onClick={() => {
              setEnableVideo((prev) => !prev);
              store.dispatch(toggleCam(!enableVideo));
            }}
          >
            <Tooltip text={enableVideo ? 'Turn off Cam' : 'Turn On Cam'}>
              {enableVideo ? (
                <CamOnIcon color={'black'} strokeWidth="1.5" />
              ) : (
                <CamOfIcon color="black" strokeWidth="1.5" />
              )}
            </Tooltip>
          </div>
        </div>
      </div>
      <div className={style.buttonsGroup}>
        <button className={style.button} onClick={handleTabRecording}>
          Current Tab
        </button>
        <button
          className={style.button}
          style={{
            borderLeft: '1px solid #2A2C33',
          }}
          onClick={handleFullScreenRecording}
        >
          Full Screen
        </button>
      </div>
    </div>
  );
};

export default Index;
