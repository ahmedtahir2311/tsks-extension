import { useRef, useState } from 'react';

import { CustomButton } from '../../../components';

import PauseIcon from '../../../assets/icons/pause-icon';
import PlayIcon from '../../../assets/icons/play-icon';
import DelIcon from '../../../assets/icons/del';

import style from './captured.module.scss';

const CapturedUI = () => {
  const videoRef = useRef(null);
  const isRecorded = false;
  const videoURL = '';

  const isSubmitting = false;
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const handleMetadataLoaded = (event) => {
    const videoDuration = event.target.duration;
    if (videoDuration === Infinity) {
      // Attempt to force the browser to seek to trigger a correct duration update
      setTimeout(() => {
        event.target.currentTime = Number.MAX_SAFE_INTEGER;
      }, 100);
    } else {
      setDuration(videoDuration);
    }
  };

  const handleDurationChange = (event) => {
    if (event.target.duration !== Infinity) {
      setDuration(event.target.duration);
    }
  };

  const togglePlayPause = () => {
    const videoEl = videoRef.current;
    if (videoEl.paused) {
      videoEl.play();
      setIsPlaying(true);
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className={style.main}>
      <p className={style.text}>Video Recorded</p>
      {isRecorded ? (
        <div className={style.videoContainer}>
          <video
            ref={videoRef}
            onLoadedMetadata={handleMetadataLoaded}
            onDurationChange={handleDurationChange}
            onClick={togglePlayPause}
          >
            <source src={videoURL} type="video/mp4" />
          </video>
          <p className={style.duration}>
            <div className={style.play}>
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </div>
            {duration.toFixed(2)}{' '}
          </p>
        </div>
      ) : (
        <div className={style.imgWrapper}>
          <img src={''} alt="img" />
        </div>
      )}
      <div className={style.btnWrapper}>
        <CustomButton
          text={'Delete Check'}
          btnClass={style.btn}
          handleClick={() => {
            console.log('onDeleteCheck');
          }}
          disabled={isSubmitting}
          startCompo={<DelIcon />}
        />

        <CustomButton
          text={'Create Check'}
          btnClass={style.generalBtn}
          handleClick={
            () => {
              console.log('onVideoSubmit');
            }
            // type === 'Screenshot' ? onScreenShotSubmit : onVideoSubmit
          }
          disabled={isSubmitting}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
};

export default CapturedUI;
