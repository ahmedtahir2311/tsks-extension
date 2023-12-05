import React from "react";
import CaptureScreenshotIcon from "../../../assets/icons/capture-screenshot-icon";
import { showModalByType } from "../../../common";

import style from "./capture-screenshot.module.scss";

const Index = () => {
  //screen capture function

  return (
    <div
      className={style.customContainer}
      onClick={() => {
        showModalByType("captureScreenShot");
      }}
    >
      <CaptureScreenshotIcon />
      <p className={style.containerText}>Capture Screenshot</p>
    </div>
  );
};

export default Index;
