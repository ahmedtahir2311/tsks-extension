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
import NewCrossIcon from "../../assets/icons/new-cross-icon";
function ScreenRecording(props) {
  const {
    recordingTime,
    isPaused,
    isMuted,
    handlePause,
    handleStopRecording,
    handleMute,
  } = useRecordingToolbar();

  const [shouldShowToolbar, setShouldShowToolbar] = useState(false);
  const [showCam, setShowCam] = useState(false);

  useEffect(() => {
    localstorage.get("settings").then((settings: any) => {
      setShouldShowToolbar(settings?.recordingToolbar);
      setShowCam(settings?.recordingToolbar);
    });
  }, []);

  const handleClose = () => {
    setShowCam(false);
    chrome.runtime.sendMessage({ target: "bubble", type: "turn-off-cam" });
  };

  return (
    <>
      <Draggable handle=".drag-handle-cam" bounds={"body"}>
        <div
          className={`is_recording_container-cam drag-handle-cam ${"drag_icon"}`}
          style={{
            opacity: showCam && shouldShowToolbar ? 1 : 0,
            pointerEvents: showCam && shouldShowToolbar ? "all" : "none",
          }}
        >
          <div className={"cross-icon"} onClick={handleClose}>
            <NewCrossIcon />
          </div>
          <UserCam />
        </div>
      </Draggable>

      <Draggable handle=".drag-handle" bounds={"body"}>
        <div
          className={"is_recording_container"}
          style={{
            opacity: !shouldShowToolbar ? 0 : 1,
            pointerEvents: !shouldShowToolbar ? "none" : "all",
          }}
        >
          <div className={`${"recording_icons"} drag-handle ${"drag_icon"}`}>
            <DragDropIcon />
          </div>
          <div className={"recording_icons"} onClick={handlePause}>
            <Tooltip text={!isPaused ? "Pause" : "Resume"}>
              {!isPaused ? <PausePurpleIcon /> : <ResumeIcon />}
            </Tooltip>
          </div>
          <div
            className={"recording_icons"}
            onClick={() => {
              handleStopRecording();
              props.reset();
            }}
          >
            <Tooltip text="Stop">
              <StopRedIcon />
            </Tooltip>
          </div>
          <div className={"recording_icons"}>{recordingTime}</div>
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
        </div>
      </Draggable>
    </>
  );
}

export default ScreenRecording;
