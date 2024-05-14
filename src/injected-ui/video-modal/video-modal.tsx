import { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "../../components";
import { checkChecks } from "../../common";

import PlayIcon from "../../assets/icons/play-icon";
import PauseIcon from "../../assets/icons/pause-icon";

// import style from "./style.module.scss";
import Trimmer from "../../components/trimmer";

import { toast } from "react-toastify";
import { reduxStore } from "../../utils/redux-store.util";
import { STORE_CAPTURING_STATE } from "../../store/actions";
import { getGeneralInfo } from "../../utils/device-info";

function VideoUI(props) {
  const videoRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [trimValues, setTrimValues] = useState({
    start: 0,
    end: 100,
  });
  const [duration, setDuration] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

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

  async function copyToClipboard(text) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        console.log("Text copied to clipboard successfully:", text);
        toast.success("Link copied to clipboard successfully");
      })
      .catch((error) => {
        console.error("Error copying Link to clipboard:", error);
        toast.error("Error copying Link to clipboard");
      });
  }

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
        ...(file?.length ? { file } : {}),
        ...(deviceInfo ? { deviceInfo } : {}),
      };
      const extensionSettings = await reduxStore.getStates("extensionSettings");

      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      if (resp.data.msg) {
        setIsSubmitting(false);
        toast.success(resp.data.msg);
        if (resp.data.link) {
          await copyToClipboard(resp.data.link);
          extensionSettings?.openInNewTab &&
            window.open(resp.data.link, "_blank");
        }
        closeHandler();
        return true;
      } else if (resp.data.error) {
        console.error(resp.data.error);
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error.message);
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

  useEffect(() => {
    (async () => {
      chrome.runtime.onMessage.addListener(
        async (message, sender, sendResponse) => {
          if (message.action === "submitVideo") {
            const deviceInfo = await getGeneralInfo();
            console.log("Message video Receive", {
              comment: "",
              file: [],
              deviceInfo,
            });
            onSubmit({ comment: "", file: [], deviceInfo });
          }
        }
      );
    })();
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
      totalSeconds: 0,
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
          <video
            ref={videoRef}
            onLoadedMetadata={handleMetadataLoaded}
            onDurationChange={handleDurationChange}
            onClick={togglePlayPause}
            onEnded={() => {
              setIsPlaying(false);
            }}
          >
            <source src={props.data} type="video/mp4" />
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
