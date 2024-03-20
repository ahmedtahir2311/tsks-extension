import React from "react";
import CaptureScreenshotIcon from "../../../assets/icons/capture-screenshot-icon";
import { showModalByType } from "../../../common";

import style from "./capture-screenshot.module.scss";
import { ModalActionEnum } from "../../../enums/ModalActionEnum.enum";

const Index = () => {
  return (
    <div
      className={style.customContainer}
      onClick={() => {
        showModalByType(ModalActionEnum.CAPTURE_SCREENSHOT);
      }}
    >
      <CaptureScreenshotIcon />
      <p className={style.containerText}>Capture Screenshot</p>
    </div>
  );
};

export default Index;
