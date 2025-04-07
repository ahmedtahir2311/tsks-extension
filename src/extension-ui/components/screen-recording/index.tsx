// MAIN POPUP FILE
import {
  startFullScreenRecording,
  startScreenRecording,
} from "../../../common";

import ScreenRecordingIcon from "../../../assets/icons/screen-recording.svg";

import style from "./screen-recording.module.scss";
import MicOffIcon from "../../../assets/icons/mic-off-icon";
import { useEffect, useState } from "react";
import MicOnIcon from "../../../assets/icons/mic-icon";
import Tooltip from "../../../components/tooltip";
import CamOnIcon from "../../../assets/icons/cam-on-icon";
import CamOfIcon from "../../../assets/icons/cam-of-icon";
import store from "../../../store/store";
import { toggleCam } from "../../../store/actions";
import InstantReplay from "../instant-replay";

const Index = ({ extensionSetting, onUrlAddition, isSelecting }) => {
  const [audioPermission, setAudioPermission] = useState(false);
  const [videoPermission, setVideoPermission] = useState(false);
  const [enableAudio, setEnableAudio] = useState(false);
  const [enableVideo, setEnableVideo] = useState(false);

  useEffect(() => {
    navigator.permissions
      // @ts-ignore
      .query({ name: "microphone" })
      .then(async function (result) {
        if (result.state === "granted") {
          setAudioPermission(true);
        } else {
          setAudioPermission(false);
        }
      })
      .catch((err) => {
        console.error(err);
      });

    navigator.permissions
      .query({ name: "camera" as PermissionName })
      .then((result) => {
        if (result.state === "granted") {
          setVideoPermission(true);
        } else {
          setVideoPermission(false);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleTabRecording = () => {
    startScreenRecording({ enableAudio, showCam: enableVideo });
    window.close();
  };

  const handleFullScreenRecording = () => {
    startFullScreenRecording({ enableAudio, showCam: enableVideo });
    window.close();
  };

  return (
    <div className={`${style.dottedLine} ${isSelecting && style.disabled}`}>
      <div className={style.titleContainer}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <img src={ScreenRecordingIcon} />
          <p>Screen Recording</p>
        </div>

        <div style={{ display: "flex", gap: "10px", marginRight: "10px" }}>
          <div
            style={{
              cursor: "pointer",
              display: isSelecting ? "none" : "block",
            }}
            onClick={() => {
              if (!audioPermission) {
                chrome.tabs.create({
                  url: chrome.runtime.getURL("permissions.html"),
                });
              } else {
                setEnableAudio(!enableAudio);
              }
            }}
          >
            <Tooltip text={audioPermission && enableAudio ? "Mute" : "Unmute"}>
              {audioPermission && enableAudio ? <MicOnIcon /> : <MicOffIcon />}
            </Tooltip>
          </div>
          <div
            style={{
              cursor: "pointer",
              display: isSelecting ? "none" : "block",
            }}
            role="button"
            onClick={() => {
              if (!videoPermission) {
                chrome.tabs.create({
                  url: chrome.runtime.getURL("videoPermission.html"),
                });
              } else {
                setEnableVideo((prev) => !prev);
                store.dispatch(toggleCam(!enableVideo));
              }
            }}
          >
            <Tooltip
              text={
                videoPermission && enableVideo ? "Turn off Cam" : "Turn On Cam"
              }
            >
              {videoPermission && enableVideo ? (
                <CamOnIcon color={"black"} />
              ) : (
                <CamOfIcon />
              )}
            </Tooltip>
          </div>
        </div>
      </div>
      <div className={style.buttonsGroup}>
        <button className={style.button} onClick={handleTabRecording}>
          Current Tab
        </button>
        <button
          className={style.button}
          style={{
            borderLeft: "1px solid rgba(0, 0, 0, .12)",
          }}
          onClick={handleFullScreenRecording}
        >
          Full Screen
        </button>
        <InstantReplay
          isSelecting={!!isSelecting}
          onUrlAddition={onUrlAddition}
          extensionSetting={extensionSetting}
        />
      </div>
    </div>
  );
};

export default Index;
