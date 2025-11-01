// Video preview inside the modal

import { useEffect, useMemo, useRef, useState } from 'react';

import { Trimmer } from '../components';

import PlayIcon from '../assets/icons/play-icon';
import PauseIcon from '../assets/icons/pause-icon';
import { Scissors, SquarePlay } from 'lucide-react';

function CapturedVideo({ videoUrl, playingVideoRef }) {
  const videoRef = useRef(null);

  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    const playPromise = videoRef.current?.play();

    if (playPromise !== undefined) {
      playPromise.catch(() => {
        /* Ignore potential error */
      });
    }
  }, [videoUrl]);

  useEffect(() => {
    playingVideoRef.current = videoRef.current;
  }, [videoRef]);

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

  const onTrimming = (newDuration) => {
    setDuration(newDuration);
  };

  const durationTime = useMemo(
    () => formatTime(duration.toFixed(2)),
    [duration]
  );

  return (
    <>
      <div className={'videoContainer'}>
        <video
          ref={videoRef}
          onLoadedMetadata={handleMetadataLoaded}
          onDurationChange={handleDurationChange}
          onClick={togglePlayPause}
          onEnded={() => {
            setIsPlaying(false);
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          preload="metadata"
        >
          <source src={`${videoUrl}#t=1.5`} type="video/mp4" />
        </video>
      </div>
      <div
        style={{
          padding: '0px 20px',
          position: 'relative',
          bottom: '20px',
        }}
      >
        <div className="durationPillContainer">
          <div className="durationPill">
            <SquarePlay size={12} />

            <p className={'duration'}>{`${parseInt(
              videoRef?.current?.duration
            )} seconds`}</p>
          </div>
          <div
            className="durationPill"
            style={{
              background: '#FFD7D7',
            }}
          >
            <Scissors size={12} />

            <p className={'duration'}>{durationTime}</p>
          </div>
        </div>
        <div className={'flexClass'}>
          <button onClick={togglePlayPause} className={'btnClass'}>
            {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
          </button>
          <Trimmer
            duration={initialDuration}
            videoRef={videoRef}
            onTrimUpdate={onTrimming}
            currentTime={videoRef?.current?.currentTime || 0}
            updateCurrentTime={(time) => {
              videoRef.current.currentTime = time;
            }}
            type="video"
          />
        </div>
      </div>
    </>
  );
}

export default CapturedVideo;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) return `${remainingSeconds.toFixed(1)} seconds`;
  return `${minutes} minutes ${remainingSeconds.toFixed(1)} seconds`;
}
