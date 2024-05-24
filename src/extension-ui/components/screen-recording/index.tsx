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
import localStorage from '../../../utils/localstorage';

interface Change {
  newValue: boolean; // Replace 'any' with the actual type of newValue if known
}

const Index = ({ isSelecting }) => {
  const [audioPermission, setAudioPermission] = useState(false);
  const [enableAudio, setEnableAudio] = useState(false);

  useEffect(() => {
    navigator.permissions
      // @ts-ignore
      .query({ name: 'microphone' })
      .then(async function (result) {
        if (result.state === 'granted') {
          setAudioPermission(true);
          const audio: any = await localStorage.get('audio');
          setEnableAudio(audio);
        } else {
          setAudioPermission(false);
        }
      })
      .catch((err) => {
        console.error(err);
      });

    const audioListener = (changes: { [key: string]: Change }) => {
      for (let [key, { newValue }] of Object.entries(changes)) {
        if (key === 'audio') {
          setEnableAudio(newValue);
        }
      }
    };

    chrome.storage.onChanged.addListener(audioListener);
    () => {
      chrome.storage.onChanged.removeListener(audioListener);
    };
  }, []);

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

        <div
          style={{
            cursor: 'pointer',
            display: isSelecting ? 'none' : 'block',
          }}
          onClick={() => {
            if (!audioPermission) {
              chrome.tabs.create({
                url: chrome.runtime.getURL('permissions.html'),
              });
            } else {
              localStorage.set('audio', !enableAudio).then(() => {
                setEnableAudio(!enableAudio);
              });
            }
          }}
        >
          <Tooltip text={audioPermission && enableAudio ? 'Unmute' : 'Mute'}>
            {audioPermission && enableAudio ? <MicOnIcon /> : <MicOffIcon />}
          </Tooltip>
        </div>
      </div>
      <div className={style.buttonsGroup}>
        <button
          className={style.button}
          onClick={() => startScreenRecording().then(() => window.close())}
        >
          Current Tab
        </button>
        <button
          className={style.button}
          style={{
            borderLeft: '1px solid #2A2C33',
          }}
          onClick={() => startFullScreenRecording().then(() => window.close())}
        >
          Full Screen
        </button>
      </div>
    </div>
  );
};

export default Index;
