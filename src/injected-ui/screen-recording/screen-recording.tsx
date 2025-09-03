// FILE USED FOR FLOATING TOOLBAR
import { useEffect, useState } from "react";
import Draggable from "react-draggable";

import DragDropIcon from "../../assets/icons/drag-drop-icon";
import MicOffIcon from "../../assets/icons/mic-off-icon";
import PausePurpleIcon from "../../assets/icons/pause-purple-icon";
import ResumeIcon from "../../assets/icons/resume";
import StopRedIcon from "../../assets/icons/stop-red-icon";

import MicOnIcon from "../../assets/icons/mic-icon";
import Tooltip from "../../components/tooltip";

import useRecordingToolbar from "../../hooks/use-recording-toolbar";
import localstorage from "../../utils/localstorage";
import UserCam from "../user-cam";
import CamOnIcon from "../../assets/icons/cam-on-icon";
import CamOfIcon from "../../assets/icons/cam-of-icon";
import DrawIcon from "../../assets/icons/drawIcon";
import AnnotationCanvas from "./annotation-canvas";
import CrossIcon from "../../assets/icons/cross-icon";
import { Pen } from "lucide-react";
import { pauseCountdown, toggleCountdown } from "../../common";
import useCountDown from "../../hooks/use-count-down";

function ScreenRecording(props) {
  const {
    recordingTime,
    isPaused,
    isMuted,
    handlePause,
    handleStopRecording,
    handleMute,
    showCam: showCamRedux,
    handleCam,
  } = useRecordingToolbar();

  const { isTimer = false, reset = () => {} } = props;
  const { countDown, isTimerPaused } = useCountDown();

  const [shouldShowToolbar, setShouldShowToolbar] = useState(false);
  const [showCam, setShowCam] = useState(false);
  const [isAnnotating, setIsAnnotating] = useState(false);

  useEffect(() => {
    localstorage.get("settings").then((settings: any) => {
      setShouldShowToolbar(settings?.recordingToolbar);
    });
  }, []);

  useEffect(() => {
    const camStatus = showCamRedux ? "turn-on-cam" : "turn-off-cam";
    setTimeout(() => {
      chrome.runtime.sendMessage({ target: "bubble", type: camStatus });
      setShowCam(showCamRedux);
    }, 800);
  }, [showCamRedux]);

  const toggleVideoOn = () => {
    chrome.runtime.sendMessage(
      { target: "bubble", type: "turn-on-cam" },
      (response) => {
        if (response) {
          setShowCam((prev) => !prev);
          handleCam();
        }
      }
    );
  };
  const toggleVideoOff = () => {
    chrome.runtime.sendMessage(
      { target: "bubble", type: "turn-off-cam" },
      (response) => {
        if (response) {
          setShowCam((prev) => !prev);
          handleCam();
        }
      }
    );
  };

  const toggleAnnotation = () => {
    setIsAnnotating(!isAnnotating);
  };

  return (
    <>
      {/* Full screen overlay for timer pause/resume */}
      {isTimer && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            zIndex: 999999,
            cursor: "pointer",
            backgroundColor: "transparent",
            pointerEvents: "all",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={toggleCountdown}
        >
          {isTimerPaused && countDown > 0 && (
            <div
              style={{
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                background: "rgba(0, 0, 0, 0.8)",
                color: "white",
                padding: "20px 30px",
                borderRadius: "50%",
                fontSize: "48px",
                fontWeight: "bold",
                zIndex: 1000001,
                pointerEvents: "none",
                width: "120px",
                height: "120px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {countDown}
            </div>
          )}
        </div>
      )}
      {isAnnotating && !isTimer && (
        <AnnotationCanvas onClose={() => setIsAnnotating(false)} />
      )}
      <Draggable handle=".drag-handle-cam" bounds={"body"}>
        <div
          className={`is_recording_container-cam drag-handle-cam `}
          style={{
            opacity: showCam && shouldShowToolbar ? 1 : 0,
            pointerEvents: showCam && shouldShowToolbar ? "all" : "none",
            cursor: "pointer",
            zIndex: isTimer ? 1000000 : "auto", // Ensure camera is above overlay when timer is active
          }}
        >
          <div className={"cross-icon cross-icon-cam"} onClick={toggleVideoOff}>
            <CrossIcon />
          </div>
          <UserCam />
        </div>
      </Draggable>

      <Draggable handle=".drag-handle" bounds={"body"}>
        <div
          className={`is_recording_container  ${
            isTimer ? "is_recording_container-timer" : ""
          }`}
          style={{
            opacity: !shouldShowToolbar ? 0 : 1,
            pointerEvents: !shouldShowToolbar ? "none" : "all",
            zIndex: isTimer ? 1000000 : "auto", // Ensure toolbar is above overlay when timer is active
          }}
        >
          {/* drag handle */}
          <div className={`${"recording_icons"} drag-handle ${"drag_icon"}`}>
            <DragDropIcon />
          </div>
          {/* stop recording */}
          <div
            className={"recording_icons"}
            onClick={() => {
              handleStopRecording();
              reset();
            }}
          >
            <Tooltip text="Stop">
              <StopRedIcon />
            </Tooltip>
          </div>
          {!isTimer && (
            <>
              {/*play/pause recording */}
              <div className={"recording_icons"} onClick={handlePause}>
                <Tooltip text={!isPaused ? "Pause" : "Resume"}>
                  {!isPaused ? <PausePurpleIcon /> : <ResumeIcon />}
                </Tooltip>
              </div>
              <div className={"recording_icons"}>{recordingTime}</div>
              <div className={"straightLine"}></div>{" "}
              <div
                className={"recording_icons"}
                onClick={toggleAnnotation}
                style={{ background: "transparent" }}
              >
                {" "}
                <Tooltip text="Annotate">
                  {" "}
                  <Pen size={24} />
                </Tooltip>{" "}
              </div>
            </>
          )}
          <div className={"straightLine"}></div>
          <div className={"recording_icons"} onClick={handleMute}>
            {!isMuted ? (
              <Tooltip text="Mute">
                <MicOnIcon isWhite={true} />{" "}
              </Tooltip>
            ) : (
              <Tooltip text="Unmute">
                <MicOffIcon />{" "}
              </Tooltip>
            )}
          </div>
          <div
            className={"recording_icons"}
            onClick={showCam ? toggleVideoOff : toggleVideoOn}
          >
            {!showCam ? (
              <Tooltip text="Turn on Cam">
                <CamOfIcon />
              </Tooltip>
            ) : (
              <Tooltip text="Turn off Cam">
                <CamOnIcon color={"white"} />{" "}
              </Tooltip>
            )}
          </div>
        </div>
      </Draggable>
    </>
  );
}

export default ScreenRecording;
