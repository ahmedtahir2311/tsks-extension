import { useEffect, useMemo, useRef, useState } from "react";
import rrwebPlayer from "rrweb-player";

import { Modal } from "../../components";
import { checkChecks } from "../../common";
import "../../assets/extension-main.css";
import PlayIcon from "../../assets/icons/play-icon";
import PauseIcon from "../../assets/icons/pause-icon";

import style from "./styles.module.scss";
import Trimmer from "../../components/trimmer";
import { reduxStore } from "../../utils/redux-store.util";
import { STORE_CAPTURING_STATE } from "../../store/actions";
import { getGeneralInfo } from "../../utils/device-info";
import { toast } from "react-toastify";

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
    if (playerRef.current && !rrwebPlayerInstance.current) {
      rrwebPlayerInstance.current = new rrwebPlayer({
        target: playerRef.current, // customizable root element
        props: {
          events: props.events,
          showController: false,
          mouseTail: false,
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
    deviceInfo,
  }: {
    comment?: string;
    file?: any;
    deviceInfo?: any;
  }) => {
    try {
      console.log(props.events);
      setIsSubmitting(true);
      const body = {
        type: "instantReplay",
        source: props.events,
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
        ...(file?.length ? { file } : {}),
        ...(deviceInfo ? { deviceInfo } : {}),
      };

      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      if (resp.data.msg) {
        toast.success(resp.data.msg);
        closeHandler();
      } else if (resp.data.error) {
        console.error(resp.data.error);
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error.message);
    }
    setIsSubmitting(false);
  };

  const downloadVideo = () => {
    const link = document.createElement("a");
    link.href = props.data;
    link.download = "downloaded_video.mp4";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleMessage = async (message, sender, sendResponse) => {
    if (message.action === "submitInstantVideo") {
      const deviceInfo = await getGeneralInfo();
      onSubmit({ comment: "", file: [], deviceInfo });
    }
  };

  useEffect(() => {
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  useEffect(() => {
    const trimPercent = (trimValues.end - trimValues.start) / 100;

    const newSeconds = trimPercent * initialDuration;

    setDuration(newSeconds);
  }, [trimValues]);

  const closeHandler = async () => {
    const initialState = {
      //for Recording
      isRecording: false,
      isPaused: false,
      isRecorded: false,
      enableMic: false,
      videoURL: "",
      captureTabId: 0,

      //universal
      isDelayed: false,
      delay: 0,
      type: "",

      //screenshot
      isSelecting: false,
      isCaptured: false,
      capturedUrl: "",
    };
    await reduxStore.dispatch({
      type: STORE_CAPTURING_STATE,
      payload: initialState,
    });

    props.reset();
  };

  const durationTime = useMemo(
    () => formatTime(duration.toFixed(2)),
    [duration]
  );

  return (
    <div className="crosscheck-modal" style={{ position: "relative" }}>
      <Modal
        isModalOpen={true}
        handleClose={closeHandler}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
        handleDownload={downloadVideo}
        allowCopy={false}
        handleCopy={() => null}
        allowComments
      >
        <div className={"videoContainer"}>
          <div ref={playerRef} className={"rrwebPlayer"} />
        </div>
        <div>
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

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) return `${remainingSeconds.toFixed(1)} seconds`;
  return `${minutes} minutes ${remainingSeconds.toFixed(1)} seconds`;
}
