import { useEffect, useRef, useState } from 'react';
import { Modal } from '../../components';
import { checkChecks, getAllDataFromModal } from '../../common';
import '../../assets/extension-main.css';
import PlayIcon from '../../assets/icons/play-icon';
import PauseIcon from '../../assets/icons/pause-icon';

import style from './style.module.scss';
import Trimmer from '../../components/trimmer';

function VideoUI(props) {
  const videoRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [trimValues, setTrimValues] = useState({
    start: 0,
    end: 100,
  });
  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    // Initial attempt to play (might just unblock user interaction)
    const playPromise = videoRef.current?.play();

    // Necessary for Safari and some other browsers
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        /* Ignore potential error */
      });
    }
  }, []);

  const handleMetadataLoaded = (event) => {
    const videoDuration = event.target.duration;
    if (videoDuration === Infinity) {
      // Attempt to force the browser to seek to trigger a correct duration update
      setTimeout(() => {
        event.target.currentTime = Number.MAX_SAFE_INTEGER;
      }, 100);
    } else {
      setInitialDuration(videoDuration);
      setDuration(videoDuration);
    }
  };

  const handleDurationChange = (event) => {
    if (event.target.duration !== Infinity) {
      setInitialDuration(event.target.duration);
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

  const onSubmit = async () => {
    try {
      setIsSubmitting(true);
      const generalInfo = await getAllDataFromModal();
      const body = {
        country: generalInfo?.geoLocation,
        viewPortSize: generalInfo?.screenDimension,
        type: 'currentTab',
        source: props.data,
        duration,
        ...(!(trimValues.start === 0 && trimValues.end === 100) && {
          startTime: (trimValues.start * duration) / 100,
          endTime: (trimValues.end * duration) / 100,
        }),
        recStartTime: props.recStartTime,
        recEndTime: props.recEndTime,
        pauseTimes: props.pauseTimes,
        resumeTimes: props.resumeTimes,
      };

      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      setIsSubmitting(false);
      if (resp.data) window.open(resp.data, '_blank');
      props.reset();
      return true;
    } catch (error) {
      console.error('Submit error:', error);
      setIsSubmitting(false);
      return false;
    }
  };

  const downloadVideo = () => {
    const link = document.createElement('a');
    link.href = props.data;
    link.download = 'downloaded_video.mp4';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === 'submitVideo') {
        onSubmit();
      }
    });
  }, []);

  useEffect(() => {
    const trimPercent = (trimValues.end - trimValues.start) / 100;

    const newSeconds = trimPercent * initialDuration;

    setDuration(newSeconds);
  }, [trimValues]);

  return (
    <div className="crosscheck-modal" style={{ position: 'relative' }}>
      <Modal
        isModalOpen={true}
        handleClose={props.reset}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
        handleDownload={downloadVideo}
        allowCopy={false}
        handleCopy={() => null}
      >
        <div className={style.videoContainer}>
          <video
            ref={videoRef}
            onLoadedMetadata={handleMetadataLoaded}
            onDurationChange={handleDurationChange}
            onClick={togglePlayPause}
          >
            <source src={props.data} type="video/mp4" />
          </video>
        </div>
        <div>
          <p className={style.duration}>{duration.toFixed(2)} seconds</p>
          <div className={style.flexClass}>
            <button onClick={togglePlayPause} className={style.btnClass}>
              {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
            </button>
            <Trimmer
              duration={duration}
              videoRef={videoRef}
              onTrimUpdate={setTrimValues}
              currentTime={videoRef.current.currentTime}
              updateCurrentTime={(time) =>
                (videoRef.current.currentTime = time)
              }
              type="video"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default VideoUI;
