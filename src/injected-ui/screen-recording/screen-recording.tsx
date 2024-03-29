import { useState, useEffect } from 'react';
import Draggable from 'react-draggable';

import { showModalByType, toggleRecording } from '../../common';

import DragDropIcon from '../../assets/icons/drag-drop-icon';
import MicOffIcon from '../../assets/icons/mic-off-icon';
import PausePurpleIcon from '../../assets/icons/pause-purple-icon';
import StopRedIcon from '../../assets/icons/stop-red-icon';

import style from './style.module.scss';

function ScreenRecording(props) {
  const [audioPermission, setAudioPermission] = useState(false);
  const [screenRecordingTime, setScreenRecordingTime] = useState('00:00');

  useEffect(() => {
    const interval = setInterval(() => {
      const startTime = new Date(props.startTime);
      const currentTime = new Date();

      // Calculate total pause duration
      let totalPauseDuration = 0;
      props.pauseTimes.forEach((pauseTime, index) => {
        const pauseDate = new Date(pauseTime);
        let resumeDate =
          index < props.resumeTimes.length
            ? new Date(props.resumeTimes[index])
            : currentTime;
        totalPauseDuration += resumeDate - pauseDate;
      });

      // Adjust the time difference for pauses
      const adjustedTimeDifference =
        currentTime - startTime - totalPauseDuration;

      let minutes = Math.floor(adjustedTimeDifference / 60000);
      let seconds = ((adjustedTimeDifference % 60000) / 1000).toFixed(0);

      minutes = minutes.toString().padStart(2, '0');
      seconds = seconds.toString().padStart(2, '0');

      setScreenRecordingTime(`${minutes}:${seconds}`);
    }, 1000); // Update every second

    return () => clearInterval(interval); // Clean up on component unmount
  }, [props.startTime, props.pauseTimes, props.resumeTimes]); // Depend on pause and resume times too

  const handleStopRecording = () => {
    showModalByType('stopScreenRecording');
    props.reset();
  };

  const handlePause = () => {
    toggleRecording();
  };

  return (
    <Draggable handle=".drag-handle">
      <div className={style.is_recording_container}>
        <div
          className={`${style.recording_icons} drag-handle ${style.drag_icon}`}
        >
          <DragDropIcon />
        </div>
        <div className={style.recording_icons} onClick={handlePause}>
          <PausePurpleIcon />
        </div>
        <div className={style.recording_icons} onClick={handleStopRecording}>
          <StopRedIcon />
        </div>
        <div className={style.recording_icons}>{screenRecordingTime}</div>
        <div className={style.straightLine}></div>
        <div
          className={style.recording_icons}
          onClick={() => setAudioPermission(!audioPermission)}
        >
          <MicOffIcon audioPermission={audioPermission} />
        </div>
      </div>
    </Draggable>
  );
}

export default ScreenRecording;
