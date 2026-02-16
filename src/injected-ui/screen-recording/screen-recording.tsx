import { useEffect, useState } from 'react';
import DragDropIcon from '../../assets/icons/drag-drop-icon';
import MicOffIcon from '../../assets/icons/mic-off-icon';
import PausePurpleIcon from '../../assets/icons/pause-purple-icon';
import ResumeIcon from '../../assets/icons/resume';
import StopRedIcon from '../../assets/icons/stop-red-icon';

import MicOnIcon from '../../assets/icons/mic-icon';
import Tooltip from '../../components/tooltip';

import useDrag from '../../hooks/use-drag';
import useRecordingToolbar from '../../hooks/use-recording-toolbar';
import UserCam from '../user-cam';
import CamOnIcon from '../../assets/icons/cam-on-icon';
import CamOfIcon from '../../assets/icons/cam-of-icon';
import AnnotationCanvas from './annotation-canvas';
import CrossIcon from '../../assets/icons/cross-icon';
import { Pen } from 'lucide-react';

function ScreenRecording(props) {
  const {
    recordingTime,
    isPaused,
    isMuted,
    handlePause,
    handleStopRecording,
    handleMute,
    showCam: showCamRedux,
    handleCam,
  } = useRecordingToolbar();

  const { isTimer = false, reset = () => {}, settings } = props;

  const [showCam, setShowCam] = useState(false);
  const [isAnnotating, setIsAnnotating] = useState(false);

  const shouldShowToolbar = settings?.recordingToolbar ?? false;

  const { dragRef: toolbarRef, style: toolbarDragStyle } = useDrag({
    initialPosition: isTimer
      ? { bottom: 50, right: Math.floor(window.innerWidth / 2 - 80) }
      : { bottom: 20, right: 20 },
    handleSelector: '.drag-handle',
  });

  const { dragRef: camRef, style: camDragStyle } = useDrag({
    initialPosition: { bottom: 20, left: 20 },
  });

  useEffect(() => {
    const camStatus = showCamRedux ? 'turn-on-cam' : 'turn-off-cam';
    setTimeout(() => {
      try {
        chrome.runtime.sendMessage(
          { target: 'bubble', type: camStatus },
          (response) => {
            if (chrome.runtime.lastError) {
              console.warn(
                'Extension context invalidated:',
                chrome.runtime.lastError
              );
              return;
            }
            setShowCam(showCamRedux);
          }
        );
      } catch (error) {
        console.warn('Extension context invalidated');
      }
    }, 800);
  }, [showCamRedux]);

  const toggleVideoOn = () => {
    try {
      chrome.runtime.sendMessage(
        { target: 'bubble', type: 'turn-on-cam' },
        (response) => {
          if (chrome.runtime.lastError) {
            console.warn(
              'Extension context invalidated:',
              chrome.runtime.lastError
            );
            return;
          }
          if (response) {
            setShowCam((prev) => !prev);
            handleCam();
          }
        }
      );
    } catch (error) {
      console.warn('Extension context invalidated');
    }
  };
  const toggleVideoOff = () => {
    try {
      chrome.runtime.sendMessage(
        { target: 'bubble', type: 'turn-off-cam' },
        (response) => {
          if (chrome.runtime.lastError) {
            console.warn(
              'Extension context invalidated:',
              chrome.runtime.lastError
            );
            return;
          }
          if (response) {
            setShowCam((prev) => !prev);
            handleCam();
          }
        }
      );
    } catch (error) {
      console.warn('Extension context invalidated');
    }
  };

  const toggleAnnotation = () => {
    setIsAnnotating(!isAnnotating);
  };

  return (
    <>
      {isAnnotating && !isTimer && (
        <AnnotationCanvas onClose={() => setIsAnnotating(false)} />
      )}
      <div
        ref={camRef}
        className={`is_recording_container-cam`}
        style={{
          ...camDragStyle,
          opacity: showCam && shouldShowToolbar ? 1 : 0,
          pointerEvents: showCam && shouldShowToolbar ? 'all' : 'none',
          cursor: 'pointer',
        }}
      >
        <div className={'cross-icon cross-icon-cam'} onClick={toggleVideoOff}>
          <CrossIcon />
        </div>
        <UserCam />
      </div>

      <div
        ref={toolbarRef}
        className={`is_recording_container ${
          isTimer ? 'is_recording_container-timer' : ''
        }`}
        style={{
          ...toolbarDragStyle,
          opacity: !shouldShowToolbar ? 0 : 1,
          pointerEvents: !shouldShowToolbar ? 'none' : 'all',
        }}
      >
        {/* drag handle */}
        <div className={`${'recording_icons'} drag-handle ${'drag_icon'}`}>
          <DragDropIcon />
        </div>
        {/* stop recording */}
        <div
          className={'recording_icons'}
          onClick={() => {
            handleStopRecording();
            reset();
          }}
        >
          <Tooltip text="Stop">
            <StopRedIcon />
          </Tooltip>
        </div>
        {!isTimer && (
          <>
            {/*play/pause recording */}
            <div className={'recording_icons'} onClick={handlePause}>
              <Tooltip text={!isPaused ? 'Pause' : 'Resume'}>
                {!isPaused ? <PausePurpleIcon /> : <ResumeIcon />}
              </Tooltip>
            </div>
            <div className={'recording_icons'}>{recordingTime}</div>
            <div className={'straightLine'}></div>{' '}
            <div
              className={'recording_icons'}
              onClick={toggleAnnotation}
              style={{ background: 'transparent' }}
            >
              {' '}
              <Tooltip text="Annotate">
                {' '}
                <Pen size={24} />
              </Tooltip>{' '}
            </div>
          </>
        )}
        <div className={'straightLine'}></div>
        <div className={'recording_icons'} onClick={handleMute}>
          {!isMuted ? (
            <Tooltip text="Mute">
              <MicOnIcon isWhite={true} />{' '}
            </Tooltip>
          ) : (
            <Tooltip text="Unmute">
              <MicOffIcon color="white" />{' '}
            </Tooltip>
          )}
        </div>
        <div
          className={'recording_icons'}
          onClick={showCam ? toggleVideoOff : toggleVideoOn}
        >
          {!showCam ? (
            <Tooltip text="Turn on Cam">
              <CamOfIcon />
            </Tooltip>
          ) : (
            <Tooltip text="Turn off Cam">
              <CamOnIcon color={'white'} />{' '}
            </Tooltip>
          )}
        </div>
      </div>
    </>
  );
}

export default ScreenRecording;
