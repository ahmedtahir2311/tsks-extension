import { useEffect, useRef, useState } from "react";
import rrwebPlayer from "rrweb-player";

import { Modal } from "../../components";
import { checkChecks } from "../../common";
import "../../assets/extension-main.css";
import PlayIcon from "../../assets/icons/play-icon";
import PauseIcon from "../../assets/icons/pause-icon";

import style from "./styles.module.scss";
import Trimmer from "../../components/trimmer";

function VideoUI(props) {
  const playerRef = useRef(null);
  const rrwebPlayerInstance = useRef(null); // Holds the rrweb player instance

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [trimValues, setTrimValues] = useState({
    start: 0,
    end: 100,
  });
  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    const handleTimeUpdate = (time) => {
      setCurrentTime(time.payload / 1000);
    };
    if (rrwebPlayerInstance.current) {
      rrwebPlayerInstance.current = null;
    }
    if (playerRef.current && !rrwebPlayerInstance.current) {
      rrwebPlayerInstance.current = new rrwebPlayer({
        target: playerRef.current, // customizable root element
        props: {
          events: props.events,
          showController: false,
          autoPlay: false,
        },
      });
      rrwebPlayerInstance.current.addEventListener(
        "ui-update-current-time",
        handleTimeUpdate
      );

      const metaData = rrwebPlayerInstance.current.getMetaData();
      setDuration(metaData.totalTime / 1000);
      setInitialDuration(metaData.totalTime / 1000);
    }
    return () => {
      if (rrwebPlayerInstance.current) {
        rrwebPlayerInstance.current.pause();
        rrwebPlayerInstance.current = null;
      }
    };
  }, [props.events]);

  const onSubmit = async ({
    comment,
    file,
  }: {
    comment?: string;
    file?: any;
  }) => {
    try {
      setIsSubmitting(true);
      const body = {
        type: "currentTab",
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
        ...(comment ? { comment } : {}),
        ...(file.length ? { file } : {}),
      };

      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      setIsSubmitting(false);
      if (resp.data) window.open(resp.data, "_blank");
      props.reset();
      return true;
    } catch (error) {
      console.error("Submit error:", error);
      setIsSubmitting(false);
      return false;
    }
  };

  const downloadVideo = () => {
    const link = document.createElement("a");
    link.href = props.data;
    link.download = "downloaded_video.mp4";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  //   useEffect(() => {
  //     chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  //       if (message.action === 'submitVideo') {
  //         onSubmit();
  //       }
  //     });
  //   }, []);

  useEffect(() => {
    const trimPercent = (trimValues.end - trimValues.start) / 100;

    const newSeconds = trimPercent * initialDuration;

    setDuration(newSeconds);
  }, [trimValues]);

  return (
    <div className="crosscheck-modal" style={{ position: "relative" }}>
      <Modal
        isModalOpen={true}
        handleClose={props.reset}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
        handleDownload={downloadVideo}
        allowCopy={false}
        handleCopy={() => null}
        allowComments
      >
        <div className={style.videoContainer}>
          <div ref={playerRef} className={style.rrwebPlayer} />
        </div>
        <div>
          <p className={style.duration}>{duration.toFixed(2)} seconds</p>
          <div className={style.flexClass}>
            <button
              onClick={() => {
                rrwebPlayerInstance.current.toggle();
                setIsPlaying(!isPlaying);
              }}
              className={style.btnClass}
            >
              {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
            </button>
            <Trimmer
              duration={duration}
              videoRef={rrwebPlayerInstance}
              onTrimUpdate={setTrimValues}
              currentTime={currentTime}
              updateCurrentTime={(time) => {
                rrwebPlayerInstance.current?.goto(time * 1000, true);
              }}
              type="instantReplay"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default VideoUI;
