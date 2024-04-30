import React, { useEffect, useMemo, useState } from "react";

import style from "../style.module.scss";
import { reduxStore } from "../../../../utils/redux-store.util";
import { mergeAndOpenInEditor } from "./helper";

const View = ({ states, isActive, setIsActive }) => {
  const {
    isDelayed,
    isCaptured,
    isRecording,
    isPaused,
    isRecorded,
    capturedUrl,
    totalSeconds,
    enableMic,
  } = states;

  const [URL, setURL] = useState("");
  const [delay, setDelay] = useState(-1);

  //for Video REcording
  const [seconds, setSeconds] = useState(totalSeconds || 0);
  const [audioPermission, setAudioPermission] = useState(enableMic || false);

  //for Delay
  useEffect(() => {
    if (isDelayed) {
      (async () => {
        const state = await reduxStore.getStates("capturingState");
        const delay = state.delay;
        if (delay) {
          console.log("I am Setting Delay ");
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

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((seconds) => seconds + 1);
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds]);

  const screenRecordingTime = useMemo(() => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }, [seconds]);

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
    <div className={style.imgWrapper}>
      {/* <img src={URL} alt="img" />
       */}
      Video has been Recorded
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
