import { useEffect, useRef, useState } from "react";

import PlayIcon from "../../../assets/icons/play-icon";

import style from "./captured.module.scss";

interface CapturedVideoProps {
  videoURL: string;
}

const CapturedVideo = ({ videoURL }: CapturedVideoProps) => {
  console.log("videoURL:", videoURL);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);

  const handleMetadataLoaded = (
    event: React.SyntheticEvent<HTMLVideoElement>
  ) => {
    const video = event.target as HTMLVideoElement;
    const videoDuration = video.duration;
    if (videoDuration === Infinity) {
      // Attempt to force the browser to seek to trigger a correct duration update
      setTimeout(() => {
        video.currentTime = Number.MAX_SAFE_INTEGER;
      }, 100);
    } else {
      setInitialDuration(videoDuration);
      setDuration(videoDuration);
    }
  };

  const handleDurationChange = (
    event: React.SyntheticEvent<HTMLVideoElement>
  ) => {
    const video = event.target as HTMLVideoElement;
    if (video.duration !== Infinity) {
      setInitialDuration(video.duration);
      setDuration(video.duration);
    }
  };

  return (
    <div className={style.main}>
      <p className={style.text}>Video Recorded</p>

      <div className={style.videoContainer}>
        <div
          className={style.previewContainer}
          style={{
            position: "relative",
            cursor: "pointer",
            borderRadius: "10px",
            width: "350px",
            height: "200px",
            overflow: "hidden",
            background: "#f1f0f0",
          }}
        >
          <video
            ref={videoRef}
            src={videoURL}
            onLoadedMetadata={handleMetadataLoaded}
            onDurationChange={handleDurationChange}
            preload="metadata"
            muted
          >
            <source src={videoURL} type="video/mp4" />
          </video>

          {/* <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              backgroundColor: "rgba(42, 44, 51, 0.8)",
              borderRadius: "50%",
              width: "60px",
              height: "60px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <PlayIcon />
          </div> */}
        </div>

        <p className={style.duration}>
          <div className={style.play}>
            <PlayIcon />
          </div>
          {duration ? duration.toFixed(2) : "0.00"}s
        </p>
      </div>
    </div>
  );
};

export default CapturedVideo;
