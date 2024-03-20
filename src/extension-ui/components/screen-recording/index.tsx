import React, { useState } from "react";
import ScreenRecordingIcon from "../../../assets/icons/screen-recording-icon";
import style from "./screen-recording.module.scss";
import { showModalByType } from "../../../common";
import { ModalActionEnum } from "../../../enums/ModalActionEnum.enum";

const Index = () => {

  return (
    <div className={style.customContainer} onClick={() => showModalByType(ModalActionEnum.START_SCREEN_RECORDING)}>
      <ScreenRecordingIcon />
      <p className={style.containerText}>Start Tab Recording</p>
    </div>
  );
};

export default Index;
