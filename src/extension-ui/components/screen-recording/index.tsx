import {
  setInitiator,
  startFullScreenRecording,
  startScreenRecording,
} from "../../../common";

import ScreenRecordingIcon from "../../../assets/icons/screen-recording.svg";

import style from "./screen-recording.module.scss";
import MicOffIcon from "../../../assets/icons/mic-off-icon";
import { useEffect, useState } from "react";
import MicOnIcon from "../../../assets/icons/mic-icon";
import Tooltip from "../../../components/tooltip";
import { reduxStore } from "../../../utils/redux-store.util";
import { setCamForRecording } from "../../../store/actions";

const Index = ({ isSelecting }) => {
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
  }, []);
  // useEffect(() => {
  //   navigator.permissions
  //     // @ts-ignore
  //     .query({ name: "camera" })
  //     .then(async function (result) {
  //       console.log('result: ', result);
  //       if (result.state === "granted") {
  //         setVideoPermission(true);
  //       } else {
  //         setVideoPermission(false);
  //       }
  //     })
  //     .catch((err) => {
  //       console.error(err);
  //     });
  // }, []);

  useEffect(() => {
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        setVideoPermission(true);
        reduxStore.dispatch(setCamForRecording(true));

        console.log("Camera access granted", stream);
      } catch (error) {
        setVideoPermission(false);
        console.warn("Camera access denied", error);
      }
    })();
  }, []);

  const handleTabRecording = () => {
    startScreenRecording({ enableAudio });
    window.close();
  };

  const handleFullScreenRecording = () => {
    startFullScreenRecording({ enableAudio });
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
          onClick={() => {
            if (!videoPermission) {
              chrome.tabs.create({
                url: chrome.runtime.getURL("videoPermission.html"),
              });
            } else {
              setEnableVideo(!enableVideo);
            }
          }}
        >
          <Tooltip text={videoPermission && enableVideo ? "Off" : "On"}>
            {videoPermission && enableVideo ? <MicOnIcon /> : <MicOffIcon />}
          </Tooltip>
        </div>
      </div>
      <div className={style.buttonsGroup}>
        <button className={style.button} onClick={handleTabRecording}>
          Current Tab
        </button>
        <button
          className={style.button}
          style={{
            borderLeft: "1px solid #2A2C33",
          }}
          onClick={handleFullScreenRecording}
        >
          Full Screen
        </button>
      </div>
    </div>
  );
};

export default Index;
