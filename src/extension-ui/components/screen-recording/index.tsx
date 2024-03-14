import React, { useState } from "react";
import ScreenRecordingIcon from "../../../assets/icons/screen-recording-icon";
import style from "./screen-recording.module.scss";
import { showModalByType } from "../../../common";

const Index = () => {
  const [isRecording, setIsRecording] = useState<boolean>(false);

  const toggleRecording = () => {
    setIsRecording((prevState) => !prevState);
    const actionType = isRecording ? "stopScreenRecording" : "startScreenRecording";
    showModalByType(actionType);
  };

  return (
    <div className={style.customContainer} onClick={toggleRecording}>
      <ScreenRecordingIcon />
      <p className={style.containerText}>{isRecording ? 'Stop Tab Recording' : 'Start Tab Recording'}</p>
    </div>
  );
};

export default Index;
