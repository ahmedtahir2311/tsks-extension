import { useState, useEffect, useMemo, useRef } from 'react';
import Draggable from 'react-draggable';

import { showModalByType, toggleAudioMic, toggleRecording } from '../../common';

import DragDropIcon from '../../assets/icons/drag-drop-icon';
import MicOffIcon from '../../assets/icons/mic-off-icon';
import PausePurpleIcon from '../../assets/icons/pause-purple-icon';
import ResumeIcon from '../../assets/icons/resume';
import StopRedIcon from '../../assets/icons/stop-red-icon';

import MicOnIcon from '../../assets/icons/mic-icon';
import { reduxStore } from '../../utils/redux-store.util';
import { STORE_CAPTURING_STATE, capturingState } from '../../store/actions';
import Tooltip from '../../components/tooltip';

function ScreenRecording(props) {
  const [audioPermission, setAudioPermission] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    setIsActive(props.initialIsActive);
    setAudioPermission(props.enableAudio);
    setSeconds(props.initialSeconds);
  }, [props]);

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((seconds) => {
          return seconds + 1;
        });
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds]);

  const handleStopRecording = () => {
    showModalByType('stopScreenRecording');
    props.reset();
  };

  const handlePause = () => {
    setIsActive((pre) => !pre);
    toggleRecording();
  };

  const handleAudioPermission = () => {
    toggleAudioMic();

    setAudioPermission((pre) => !pre);
  };

  const screenRecordingTime = useMemo(() => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds
      .toString()
      .padStart(2, '0')}`;
  }, [seconds]);

  const handleMessage = (message, sender, sendResponse) => {
    if (message.action === 'toggleRecording') {
      handlePause();
    }
    if (message.action === 'audioPermission') {
      handleAudioPermission();
    }
    if (message.action === 'stopRecording') {
      handleStopRecording();
    }
  };

  useEffect(() => {
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  const iframeRef = useRef(null);

  const handleButtonClick = () => {
    try {
      const iframe = iframeRef.current;
      if (iframe && iframe.contentWindow) {
        const videoElement =
          iframe.contentWindow.document.getElementById('videoElement');
        console.log(videoElement);
        if (videoElement && videoElement !== document.pictureInPictureElement) {
          videoElement.requestPictureInPicture();
        } else {
          document.exitPictureInPicture();
        }
      } else {
        console.error('Iframe content is not accessible.');
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Draggable handle=".drag-handle" bounds={'body'}>
      <div
        className={'is_recording_container'}
        style={{
          opacity: !props.recordingToolbar ? 0 : 1,
          pointerEvents: !props.recordingToolbar ? 'none' : 'all',
        }}
      >
        <div className={`${'recording_icons'} drag-handle ${'drag_icon'}`}>
          <DragDropIcon />
        </div>
        <iframe
          id="iframe-crosscheck"
          src={chrome.runtime.getURL('abc.html')}
          allow="camera"
          ref={iframeRef}
          onLoad={handleButtonClick} // Ensure the iframe has loaded before accessing its content
          style={{
            borderRadius: '50%',
            height: '400px',
            width: '400px',
          }}
        />
        <button onClick={handleButtonClick}>PIP</button>
        <div className={'recording_icons'} onClick={handlePause}>
          <Tooltip text={isActive ? 'Pause' : 'Resume'}>
            {isActive ? <PausePurpleIcon /> : <ResumeIcon />}
          </Tooltip>
        </div>
        <div className={'recording_icons'} onClick={handleStopRecording}>
          <Tooltip text="Stop">
            <StopRedIcon />
          </Tooltip>
        </div>
        <div className={'recording_icons'}>{screenRecordingTime}</div>
        <div className={'straightLine'}></div>
        <div className={'recording_icons'} onClick={handleAudioPermission}>
          {audioPermission ? (
            <Tooltip text="Mute">
              <MicOnIcon isWhite={true} />{' '}
            </Tooltip>
          ) : (
            <Tooltip text="Unmute">
              <MicOffIcon />{' '}
            </Tooltip>
          )}
        </div>
      </div>
    </Draggable>
  );
}

export default ScreenRecording;
