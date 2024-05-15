import React, { useEffect, useMemo, useRef, useState } from "react";

import style from "../style.module.scss";
import { reduxStore } from "../../../../utils/redux-store.util";
import { calculateActiveSeconds, mergeAndOpenInEditor } from "./helper";
import PlayIcon from "../../../../assets/icons/play-icon";
import PauseIcon from "../../../../assets/icons/pause-icon";

const View = ({ states, isActive, setIsActive }) => {
  const videoRef = useRef(null);

  const {
    isDelayed,
    isCaptured,
    isRecording,
    isPaused,
    isRecorded,
    capturedUrl,
    videoURL,
    recordTimes,
  } = states;

  const { recStartTime, pauseTimes, resumeTimes } = recordTimes;

  const [URL, setURL] = useState("");
  const [delay, setDelay] = useState(-1);

  //for Video REcording
  const [seconds, setSeconds] = useState(
    calculateActiveSeconds(recStartTime, pauseTimes, resumeTimes) || 0
  );
  const [oriSeconds, setOriSeconds] = useState(0);

  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  //for Delay
  useEffect(() => {
    if (isDelayed) {
      (async () => {
        const state = await reduxStore.getStates("capturingState");
        const delay = state.delay;
        if (delay) {
          setDelay(delay);
        }
      })();

      const interval = setInterval(() => {
        setDelay((prevSeconds) => {
          if (prevSeconds > 0) {
            return prevSeconds - 1;
          } else {
            clearInterval(interval); // Stop the timer when seconds reach zero

            return prevSeconds;
          }
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, []);

  useEffect(() => {
    if (delay === 0 && (!isCaptured || !isRecorded)) {
      window.close();
    }
  }, [delay]);

  //for Screen Shot Captured
  useEffect(() => {
    (async () => {
      if (isCaptured) {
        const captureURL = capturedUrl;
        if (typeof captureURL === "object" && captureURL.length > 0) {
          mergeAndOpenInEditor(captureURL, setURL);
        } else {
          setURL(captureURL);
        }
      }
    })();
  }, []);

  //for video Captured
  useEffect(() => {
    let interval = null;
    if (isActive) {
      console.log("i am Started");

      interval = setInterval(() => {
        setSeconds((seconds) => seconds + 1);
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      console.log("i am removed in else");

      clearInterval(interval);
    }
    return () => {
      console.log("i am Removed");
      clearInterval(interval);
    };
  }, [isActive, seconds]);

  useEffect(() => {
    console.log(seconds);
    setOriSeconds(seconds);
  }, [seconds]);

  const screenRecordingTime = useMemo(() => {
    const minutes = Math.floor(oriSeconds / 60);
    const remainingSeconds = oriSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }, [oriSeconds]);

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

  return isDelayed ? (
    <div className={style.timerDiv}>
      <p className={style.timer}>{`${delay} Sec`}</p>
    </div>
  ) : isCaptured ? (
    <div className={style.imgWrapper}>
      <img src={URL} alt="img" />
    </div>
  ) : isRecording || isPaused ? (
    <div className={style.timerDiv}>
      <p className={style.timer}>{screenRecordingTime}</p>
    </div>
  ) : isRecorded ? (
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
        {duration.toFixed(2)}{" "}
      </p>
    </div>
  ) : (
    <></>
  );
};

export default View;

// : isRecorded ? (
//     <div className={style.imgWrapper}>
//       <img src={""} alt="img" />
//     </div>
//   ) :

//   : isRecording || isPaused ? (
//     <div className={style.timerDiv}>
//       <p className={style.timer}>{`${delay} Sec`}</p>
//     </div>
//   ) :
