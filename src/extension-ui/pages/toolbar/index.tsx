// File running in popup when screen is being recorded.
import { useNavigate } from "react-router-dom";
import Tooltip from "../../../components/tooltip";

import { discardScreenRecording } from "../../../common";

import DelIcon from "../../../assets/icons/del";
import MicOnIcon from "../../../assets/icons/mic-icon";
import MicOffIcon from "../../../assets/icons/mic-off-icon";
import PausePurpleIcon from "../../../assets/icons/pause-purple-icon";
import StopRedIcon from "../../../assets/icons/stop-red-icon";
import ResumeIcon from "../../../assets/icons/resume";

import style from "./toolbar.module.scss";

import useRecordingToolbar from "../../../hooks/use-recording-toolbar";
import ToolbarPauseIcon from "../../../assets/icons/toolbar/toolbar-pause";
import ToolBarStop from "../../../assets/icons/toolbar/toolbar-stop";

const ToolbarUI = () => {
  const navigate = useNavigate();
  const {
    isPaused,
    isMuted,
    recordingTime,
    handlePause,
    handleStopRecording,
    handleMute
  } = useRecordingToolbar();

  const handleDeleteRecording = async () => {
    await discardScreenRecording();

    navigate("/");
  };

  return (
    <div className={style.main} style={{ margin: "20px" }}>
      <p className={style.text}>{isPaused ? "Paused" : "Recording..."}</p>
      <div className={style.timerDiv}>
        <p className={style.timer}>{recordingTime}</p>
      </div>
      <div className={style.frame}>
        <div className={style.wrapper}>
          <div
            className={style["delete-wrapper"]}
            onClick={handleDeleteRecording}
          >
            <Tooltip text={"Discard"}>
              <DelIcon color="black"/>
            </Tooltip>
          </div>
          <div className={style["icon-wrapper"]} onClick={handleMute}>
            {!isMuted ? (
              <Tooltip text="Mute">
                <MicOnIcon isWhite={false} strokeWidth="1.5"/>{" "}
              </Tooltip>
            ) : (
              <Tooltip text="Unmute">
                <MicOffIcon color="black" strokeWidth="1.5"/>{" "}
              </Tooltip>
            )}
          </div>
        </div>
        <img className={style.line} src="img/line-262.svg" alt="line" />

        <div className={style.div} onClick={handlePause}>
          {!isPaused ? <ToolbarPauseIcon /> : <ResumeIcon />}

          <div
            className={style["div-2"]}
            onClick={() => {
              handleStopRecording();
              window.close();
            }}
          >
            <ToolBarStop />

            <div className={style["time-wrapper"]}>
              <div className={style.time}>Stop Recording</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolbarUI;
