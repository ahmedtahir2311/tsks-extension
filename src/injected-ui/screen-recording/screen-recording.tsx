import { useState, useEffect, useMemo } from "react";
import Draggable from "react-draggable";

import { showModalByType, toggleAudioMic, toggleRecording } from "../../common";

import DragDropIcon from "../../assets/icons/drag-drop-icon";
import MicOffIcon from "../../assets/icons/mic-off-icon";
import PausePurpleIcon from "../../assets/icons/pause-purple-icon";
import ResumeIcon from "../../assets/icons/resume";
import StopRedIcon from "../../assets/icons/stop-red-icon";

import MicOnIcon from "../../assets/icons/mic-icon";
import { reduxStore } from "../../utils/redux-store.util";
import { STORE_CAPTURING_STATE, capturingState } from "../../store/actions";
import Tooltip from "../../components/tooltip";

function ScreenRecording(props) {
  const [audioPermission, setAudioPermission] = useState(
    props.enableAudio || false
  );
  const [isActive, setIsActive] = useState(props.initialIsActive || true);
  const [seconds, setSeconds] = useState(props.initialSeconds || 0);

  useEffect(() => {
    setIsActive(props.initialIsActive);
  }, [props.initialIsActive]);

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((seconds) => {
          reduxStore.dispatch({
            type: STORE_CAPTURING_STATE,
            payload: {
              totalSeconds: seconds + 1,
            },
          });

          return seconds + 1;
        });
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds]);

  const handleStopRecording = () => {
    showModalByType("stopScreenRecording");
    props.reset();
  };
  const handleDiscardRecording = () => {
    showModalByType("discardScreenRecording");
    props.reset();
  };

  const handlePause = () => {
    setIsActive((pre) => !pre);
    toggleRecording();
  };

  const handleAudioPermission = () => {
    toggleAudioMic();

    setAudioPermission((pre) => !pre);
  };

  const screenRecordingTime = useMemo(() => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }, [seconds]);

  useEffect(() => {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === "toggleRecording") {
        handlePause();
      }
      if (message.action === "audioPermission") {
        handleAudioPermission();
      }
      if (message.action === "stopRecording") {
        handleStopRecording();
      }
      if (message.action === "discardRecording") {
        handleDiscardRecording();
      }
    });
  }, []);

  return (
    <Draggable handle=".drag-handle">
      <div className={"is_recording_container"}>
        <div className={`${"recording_icons"} drag-handle ${"drag_icon"}`}>
          <DragDropIcon />
        </div>
        <div className={"recording_icons"} onClick={handlePause}>
          <Tooltip text={isActive ? "Pause" : "Resume"}>
            {isActive ? <PausePurpleIcon /> : <ResumeIcon />}
          </Tooltip>
        </div>
        <div className={"recording_icons"} onClick={handleStopRecording}>
          <Tooltip text="Stop">
            <StopRedIcon />
          </Tooltip>
        </div>
        <div className={"recording_icons"}>{screenRecordingTime}</div>
        <div className={"straightLine"}></div>
        <div className={"recording_icons"} onClick={handleAudioPermission}>
          {audioPermission ? (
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
  );
}

export default ScreenRecording;
