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

const ToolbarUI = () => {
  const navigate = useNavigate();
  const {
    isPaused,
    isMuted,
    recordingTime,
    handlePause,
    handleStopRecording,
    handleMute,
  } = useRecordingToolbar();

  console.log({
    isPaused,
    isMuted,
    recordingTime,
    handlePause,
    handleStopRecording,
    handleMute,
  });

  const handleDeleteRecording = async () => {
    await discardScreenRecording();

    navigate("/");
  };

  return (
    <div className={style.main}>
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
              <DelIcon />
            </Tooltip>
          </div>
          <div className={style["icon-wrapper"]} onClick={handleMute}>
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
        <img className={style.line} src="img/line-262.svg" alt="line" />

        <div className={style.div} onClick={handlePause}>
          {!isPaused ? <PausePurpleIcon /> : <ResumeIcon />}

          <div
            className={style["div-2"]}
            onClick={() => {
              handleStopRecording();
              window.close();
            }}
          >
            <StopRedIcon />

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
