import { showModalByType } from "../../../common";

import { ModalActionEnum } from "../../../enums/ModalActionEnum.enum";
import ScreenRecordingIcon from "../../../assets/icons/screen-recording.svg";

import style from "./screen-recording.module.scss";
import MicOffIcon from "../../../assets/icons/mic-off-icon";
import { useEffect, useState } from "react";
import MicOnIcon from "../../../assets/icons/mic-icon";
import Tooltip from "../../../components/tooltip";
import Camera from "../../../assets/icons/camera";
import NoCamera from "../../../assets/icons/no-camera";
import { reduxStore } from "../../../utils/redux-store.util";
import { STORE_CAPTURING_STATE } from "../../../store/actions";

const Index = ({ isSelecting }) => {
  const [audioPermission, setAudioPermission] = useState(false);
  const [enableAudio, setEnableAudio] = useState(false);
  const [cameraPermission, setCameraPermission] = useState(false);
  const [enableCamera, setEnableCamera] = useState(false);

  useEffect(() => {
    navigator.permissions
      // @ts-ignore
      .query({ name: "microphone" })
      .then(function (result) {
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
      // @ts-ignore
      .query({ name: "camera" })
      .then(function (result) {
        if (result.state === "granted") {
          setCameraPermission(true);
        } else {
          setCameraPermission(false);
        }
      })
      .catch((err) => {
        console.error(err);
      });
  }, []);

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
            if (!cameraPermission) {
              chrome.tabs.create({
                url: chrome.runtime.getURL("permissions.html"),
              });
            } else {
              reduxStore.dispatch({
                type: STORE_CAPTURING_STATE,
                payload: {
                  enableVideoStream: !enableCamera,
                },
              });
              setEnableCamera(!enableCamera);
            }
          }}
        >
          <Tooltip
            text={
              cameraPermission && enableCamera
                ? "No Video Streaming"
                : "Video Streaming"
            }
          >
            {cameraPermission && enableCamera ? <Camera /> : <NoCamera />}
          </Tooltip>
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
              reduxStore.dispatch({
                type: STORE_CAPTURING_STATE,
                payload: {
                  enableMic: !enableAudio,
                },
              });
              setEnableAudio(!enableAudio);
            }
          }}
        >
          <Tooltip text={audioPermission && enableAudio ? "Unmute" : "Mute"}>
            {audioPermission && enableAudio ? <MicOnIcon /> : <MicOffIcon />}
          </Tooltip>
        </div>
      </div>
      <div className={style.buttonsGroup}>
        <button
          className={style.button}
          onClick={() =>
            showModalByType(
              ModalActionEnum.START_SCREEN_RECORDING,
              enableAudio,
              enableCamera
            ).then(() => window.close())
          }
        >
          Current Tab
        </button>
        <button
          className={style.button}
          style={{
            borderLeft: "1px solid #2A2C33",
          }}
          onClick={() =>
            showModalByType(
              ModalActionEnum.START_FULL_SCREEN_RECORDING,
              enableAudio,
              enableCamera
            ).then(() => window.close())
          }
        >
          Full Screen
        </button>
      </div>
    </div>
  );
};

export default Index;
