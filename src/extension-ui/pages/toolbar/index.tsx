import { useState } from 'react';

import Tooltip from '../../../components/tooltip';

import {
  stopRecordingFromExtension,
  toggleAudioMic,
  toggleRecordingFromExtension,
} from '../../../common';
import localStorage from '../../../utils/localstorage';

import DelIcon from '../../../assets/icons/del';
import MicOnIcon from '../../../assets/icons/mic-icon';
import MicOffIcon from '../../../assets/icons/mic-off-icon';
import PausePurpleIcon from '../../../assets/icons/pause-purple-icon';
import StopRedIcon from '../../../assets/icons/stop-red-icon';
import ResumeIcon from '../../../assets/icons/resume';

import style from './toolbar.module.scss';

const ToolbarUI = () => {
  const screenRecordingTime = '00:11';
  const isActive = true;
  const [audioPermission, setAudioPermission] = useState(false);

  const handleAudioPermission = () => {
    toggleAudioMic();
    localStorage.set('audio', !audioPermission).then(() => {
      setAudioPermission((pre) => !pre);
    });
  };

  //for Recording
  const handleStopRecording = () => {
    stopRecordingFromExtension();
    window.close();
  };

  const handlePause = async () => {
    toggleRecordingFromExtension();

    // setCapturingState((pre) => ({
    //   ...pre,
    //   isRecording: !isActive ? true : false,
    //   isPaused: isActive ? true : false,
    // }));

    // setIsActive((pre) => !pre);
  };

  const handleDeleteRecording = async () => {
    localStorage.set('ui', '/');
    // await discardScreenRecording();

    const initialState = {
      //for Recording
      isRecording: false,
      isPaused: false,
      isRecorded: false,
      videoURL: '',

      //universal
      isDelayed: false,
      delay: 0,
      type: '',

      //screenshot
      isSelecting: false,
      isCaptured: false,
      capturedUrl: '',
    };

    // await reduxStore.dispatch({
    //   type: STORE_CAPTURING_STATE,
    //   payload: initialState,
    // });
    // setCapturingState(initialState);
  };

  return (
    <div className={style.main}>
      <p className={style.text}>Recording...</p>
      <div className={style.timerDiv}>
        <p className={style.timer}>{screenRecordingTime}</p>
      </div>
      <div className={style.frame}>
        <div className={style.wrapper}>
          <div
            className={style['delete-wrapper']}
            onClick={handleDeleteRecording}
          >
            <Tooltip text={'Discard'}>
              <DelIcon />
            </Tooltip>
          </div>
          <div
            className={style['icon-wrapper']}
            onClick={handleAudioPermission}
          >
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
        <img className={style.line} src="img/line-262.svg" alt="line" />

        <div className={style.div} onClick={handlePause}>
          {isActive ? <PausePurpleIcon /> : <ResumeIcon />}

          <div className={style['div-2']} onClick={handleStopRecording}>
            <StopRedIcon />

            <div className={style['time-wrapper']}>
              <div className={style.time}>Stop Recording</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolbarUI;
