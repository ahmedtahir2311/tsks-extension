import React from "react";
import ScreenRecordingIcon from "../../../assets/icons/screen-recording-icon";
import style from "./screen-recording.module.scss";
import { showModalByType } from "../../../common";

const Index = () => {
  return (
    <div
      className={style.customContainer}
      onClick={() => showModalByType("startScreenRecording")}
    >
      <ScreenRecordingIcon />
      <p className={style.containerText}>Screen Recording</p>
    </div>
  );
};

export default Index;
