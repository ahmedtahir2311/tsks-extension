import { useEffect, useMemo, useRef, useState } from "react";
import rrwebPlayer from "rrweb-player";

import { Modal } from "../../components";
import { createCheck } from "../../common";
import "../../assets/extension-main.css";
import PlayIcon from "../../assets/icons/play-icon";
import PauseIcon from "../../assets/icons/pause-icon";

import Trimmer from "../../components/trimmer";
import { getGeneralInfo } from "../../utils/device-info";
import { toast } from "react-toastify";
import { reduxStore } from "../../utils/redux-store.util";

function VideoUI({ events }) {
  const playerRef = useRef(null);
  const rrwebPlayerInstance = useRef(null); // Holds the rrweb player instance

  const [currentTime, setCurrentTime] = useState(0);

  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (playerRef.current && !rrwebPlayerInstance.current) {
      rrwebPlayerInstance.current = new rrwebPlayer({
        target: playerRef.current, // customizable root element
        props: {
          events: events,
          showController: false,
          mouseTail: false,
          autoPlay: false,
        },
      });

      const handleTimeUpdate = (time) => {
        setCurrentTime(time.payload / 1000);
        const totalTime = rrwebPlayerInstance.current.getMetaData().totalTime;
        console.log(time.payload, totalTime);
        if (time.payload >= totalTime) {
          rrwebPlayerInstance.current.toggle();
          setIsPlaying((pre) => !pre);
        }
      };

      rrwebPlayerInstance.current.addEventListener(
        "ui-update-current-time",
        handleTimeUpdate
      );

      const metaData = rrwebPlayerInstance.current.getMetaData();
      setDuration(metaData.totalTime / 1000);
      setInitialDuration(metaData.totalTime / 1000);
      reduxStore.dispatch({
        type: "instantStartEndTime",
        payload: { startTime: metaData.startTime, endTime: metaData.endTime },
      });
    }
    return () => {
      if (rrwebPlayerInstance.current) {
        rrwebPlayerInstance.current.pause();
        rrwebPlayerInstance.current = null;
      }
    };
  }, [events]);

  const onTrimming = (newDuration) => {
    setDuration(newDuration);
  };

  const durationTime = useMemo(
    () => formatTime(duration.toFixed(2)),
    [duration]
  );

  return (
    <>
      <div className={"videoContainer instantVideoContainer"}>
        <div ref={playerRef} className={"rrwebPlayer"} />
      </div>
      <div style={{ marginTop: "10px" }}>
        <p className={"duration"}>{durationTime}</p>
        <div className={"flexClass"}>
          <button
            onClick={() => {
              rrwebPlayerInstance.current.toggle();
              setIsPlaying(!isPlaying);
            }}
            className={"btnClass"}
          >
            {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
          </button>
          <Trimmer
            duration={initialDuration}
            videoRef={rrwebPlayerInstance}
            onTrimUpdate={onTrimming}
            currentTime={currentTime}
            updateCurrentTime={(time) => {
              rrwebPlayerInstance.current?.goto(time * 1000, true);
              setIsPlaying(true);
            }}
            type='instantReplay'
          />
        </div>
      </div>
    </>
  );
}

export default VideoUI;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) return `${remainingSeconds.toFixed(1)} seconds`;
  return `${minutes} minutes ${remainingSeconds.toFixed(1)} seconds`;
}
