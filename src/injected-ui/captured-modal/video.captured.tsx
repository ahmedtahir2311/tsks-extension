import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Trimmer } from "../../components";

import PlayIcon from "../../assets/icons/play-icon";
import PauseIcon from "../../assets/icons/pause-icon";
import debounce from "../../utils/debounce-util";

function CapturedVideo({
  videoUrl,
  onTrimUpdate = (start, end, duration) => {},
}) {
  const videoRef = useRef(null);

  const [trimValues, setTrimValues] = useState({
    start: 0,
    end: 100,
  });

  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    const playPromise = videoRef.current?.play();

    if (playPromise !== undefined) {
      playPromise.catch(() => {
        /* Ignore potential error */
      });
    }
  }, [videoUrl]);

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

  const debouncedOnTrimUpdate = useCallback(
    debounce((start, end, duration) => {
      onTrimUpdate(start, end, duration);
    }, 1000),
    [onTrimUpdate]
  );

  useEffect(() => {
    const trimPercent = (trimValues.end - trimValues.start) / 100;

    const newSeconds = trimPercent * initialDuration;

    setDuration(newSeconds);

    debouncedOnTrimUpdate(trimValues.start, trimValues.end, newSeconds);
  }, [trimValues]);

  const durationTime = useMemo(
    () => formatTime(duration.toFixed(2)),
    [duration]
  );

  return (
    <>
      <div className={"videoContainer"}>
        <video
          ref={videoRef}
          onLoadedMetadata={handleMetadataLoaded}
          onDurationChange={handleDurationChange}
          onClick={togglePlayPause}
          onEnded={() => {
            setIsPlaying(false);
          }}
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      </div>
      <div>
        <p className={"duration"}>{durationTime}</p>
        <div className={"flexClass"}>
          <button onClick={togglePlayPause} className={"btnClass"}>
            {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
          </button>
          <Trimmer
            duration={duration}
            videoRef={videoRef}
            onTrimUpdate={setTrimValues}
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
