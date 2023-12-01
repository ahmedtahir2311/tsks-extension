import React from "react";
import ScreenRecordingIcon from "../../../assets/icons/screen-recording-icon";
import style from "./screen-recording.module.scss";

const Index = () => {
  return (
    <div className={style.customContainer}>
      <ScreenRecordingIcon />
      <p className={style.containerText}>Screen Recording</p>
    </div>
  );
};

export default Index;
