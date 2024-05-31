import { useEffect, useRef, useState } from "react";

import PauseIcon from "../../../assets/icons/pause-icon";
import PlayIcon from "../../../assets/icons/play-icon";

import style from "./captured.module.scss";

const CapturedVideo = ({ videoURL }) => {
  const videoRef = useRef(null);

  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    const playPromise = videoRef.current?.play();

    if (playPromise !== undefined) {
      playPromise.catch(() => {
        /* Ignore potential error */

        videoRef;
      });
    }
  }, [videoURL]);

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

    if (isPlaying) {
      videoEl.pause();
      setIsPlaying(false);
    } else {
      videoEl.play();
      setIsPlaying(true);
    }
  };

  console.log({ videoRef });

  return (
    <div className={style.main}>
      <p className={style.text}>Video Recorded</p>

      <div className={style.videoContainer}>
        <video
          ref={videoRef}
          onLoadedMetadata={handleMetadataLoaded}
          onDurationChange={handleDurationChange}
          onClick={togglePlayPause}
          onEnded={() => {
            setIsPlaying(false);
          }}
          src={videoURL}
        >
          <source src={videoURL} type="video/mp4" />
        </video>
        <p className={style.duration}>
          <div className={style.play}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </div>
          {duration.toFixed(2)}{" "}
        </p>
      </div>
    </div>
  );
};

export default CapturedVideo;
