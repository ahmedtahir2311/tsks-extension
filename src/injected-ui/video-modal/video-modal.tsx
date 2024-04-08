import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from '../../components';
import { checkChecks, getAllDataFromModal } from '../../common';
import '../../assets/extension-main.css';
import { secondsToTimeFormat } from '../../utils/second-to-time-format';
import PlayIcon from '../../assets/icons/play-icon';
import PauseIcon from '../../assets/icons/pause-icon';

import style from './style.module.scss';

function VideoUI(props) {
  const videoRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [trimValues, setTrimValues] = useState<number[]>();
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState(0);

  const handleTimeUpdate = (event) => {
    if (duration > 0) {
      // Ensure duration is valid before updating currentTime
      setCurrentTime(event.target.currentTime);
    }
  };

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

  const markerPosition = useMemo(() => {
    duration > 0 ? (currentTime / duration) * 100 : 0;
  }, [duration, currentTime]);

  const onSubmit = async () => {
    try {
      const formattedTrimValues = secondsToTimeFormat(trimValues);
      setIsSubmitting(true);
      const generalInfo = await getAllDataFromModal();
      const body = {
        generalInfo: {
          country: generalInfo?.geoLocation,
          viewPortSize: generalInfo?.screenDimension,
        },
        preview: props?.preview,
        mediaType: 'Recording',
        mediaSource: props.data,
        duration,
        ...(formattedTrimValues.length && {
          startTime: formattedTrimValues[0],
          endTime: formattedTrimValues[1],
        }),
      };

      // Make API call to check checks
      const {
        resp: { data },
      }: any = await checkChecks(body);
      setIsSubmitting(false);
      if (data && props?.extensionData?.openInNewTab)
        window.open(data?.link, '_blank');
      props.reset();
      return true;
    } catch (error) {
      console.error('Submit error:', error);
      setIsSubmitting(false);
      return false;
    }
  };

  const downloadVideo = () => {
    // Create a link element
    const link = document.createElement('a');
    // Set the href to the base64 string
    link.href = props.data;
    // Set the download attribute with a filename
    link.download = 'downloaded_video.mp4';
    // Append the link to the body
    document.body.appendChild(link);
    // Simulate a click on the link
    link.click();
    // Remove the link from the body
    document.body.removeChild(link);
  };

  return (
    <div className="crosscheck-modal" style={{ position: 'relative' }}>
      <Modal
        isModalOpen={true}
        handleClose={props.reset}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
        handleDownload={downloadVideo}
      >
        <div
          style={{
            width: '100%',
            height: 'calc( 100% - 68px )',
          }}
        >
          <video
            ref={videoRef}
            onLoadedMetadata={handleMetadataLoaded}
            onDurationChange={handleDurationChange}
            onTimeUpdate={handleTimeUpdate}
            style={{
              borderRadius: '10px',
              width: '100%',
              height: '100%',
            }}
          >
            <source src={props.data} type="video/mp4" />
          </video>
        </div>
        <div>
          {' '}
          <p
            style={{
              textAlign: 'center',
              margin: '0px',
            }}
          >
            {duration.toFixed(2)}
          </p>
          <div className={style.flexClass}>
            <button onClick={togglePlayPause} className={style.btnClass}>
              {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
            </button>
            <div className={style.progress}>
              <div
                style={{
                  height: '40px',
                  width: '2px',
                  backgroundColor: 'red',
                  position: 'absolute',
                  left: `${markerPosition}%`,
                }}
              ></div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default VideoUI;

/*

  const onSubmit = async () => {
    try {
      const formattedTrimValues = secondsToTimeFormat(trimValues);
      setIsSubmitting(true);
      const generalInfo = await getAllDataFromModal();
      const body = {
        generalInfo: {
          country: generalInfo?.geoLocation,
          viewPortSize: generalInfo?.screenDimension,
        },
        preview: props?.preview,
        mediaType: 'Recording',
        mediaSource: props.data,
        ...(formattedTrimValues.length && {
          startTime: formattedTrimValues[0],
          endTime: formattedTrimValues[1],
        }),
      };

      // Make API call to check checks
      const {
        resp: { data },
      }: any = await checkChecks(body);
      setIsSubmitting(false);
      if (data && props?.extensionData?.openInNewTab)
        window.open(data?.link, '_blank');
      props.reset();
      return true;
    } catch (error) {
      console.error('Submit error:', error);
      setIsSubmitting(false);
      return false;
    }
  };

*/
