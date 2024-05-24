import { useState, useEffect, useMemo } from "react";
import Draggable from "react-draggable";

import {
  stopScreenRecording,
  toggleAudioMic,
  toggleRecording,
} from "../../common";

import DragDropIcon from "../../assets/icons/drag-drop-icon";
import MicOffIcon from "../../assets/icons/mic-off-icon";
import PausePurpleIcon from "../../assets/icons/pause-purple-icon";
import ResumeIcon from "../../assets/icons/resume";
import StopRedIcon from "../../assets/icons/stop-red-icon";

import MicOnIcon from "../../assets/icons/mic-icon";
import Tooltip from "../../components/tooltip";
import localStorage from "../../utils/localstorage";

interface Change {
  newValue: boolean; // Replace 'any' with the actual type of newValue if known
}

interface Change {
  newValue: boolean; // Replace 'any' with the actual type of newValue if known
}

function ScreenRecording(props) {
  const [audioPermission, setAudioPermission] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    (async () => {
      const audio: any = await localStorage.get("audio");
      setAudioPermission(audio);
    })();
    setIsActive(props.initialIsActive);
    setSeconds(props.initialSeconds);
    const audioListener = (changes: { [key: string]: Change }) => {
      for (let [key, { newValue }] of Object.entries(changes)) {
        if (key === "audio") {
          setAudioPermission(newValue);
        }
      }
    };

    chrome.storage.onChanged.addListener(audioListener);
    return () => {
      chrome.storage.onChanged.removeListener(audioListener);
    };
  }, [props]);

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((seconds) => {
          return seconds + 1;
        });
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds]);

  const handleStopRecording = () => {
    stopScreenRecording();
    props.reset();
  };

  const handlePause = () => {
    setIsActive((pre) => !pre);
    toggleRecording();
  };

  const handleAudioPermission = () => {
    toggleAudioMic();
    const newAudioPermission = !audioPermission;
    localStorage.set("audio", newAudioPermission).then(() => {
      setAudioPermission(newAudioPermission);
    });
  };

  const screenRecordingTime = useMemo(() => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }, [seconds]);

  const handleMessage = (message, sender, sendResponse) => {
    if (message.action === "toggleRecording") {
      handlePause();
    }
    if (message.action === "stopRecording") {
      handleStopRecording();
    }
  };

  useEffect(() => {
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  return (
    <Draggable handle=".drag-handle" bounds={"body"}>
      <div
        className={"is_recording_container"}
        style={{
          opacity: !props.recordingToolbar ? 0 : 1,
          pointerEvents: !props.recordingToolbar ? "none" : "all",
        }}
      >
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
