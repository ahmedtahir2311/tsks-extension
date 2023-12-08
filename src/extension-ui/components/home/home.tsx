import React, { useEffect, useState } from "react";
import CaptureScreenshot from "../capture-screenshot";
import ScreenRecording from "../../components/screen-recording";
import InstantReplay from "../../components/instant-replay";
import SettingIcon from "../../../assets/icons/setting-icon";

import style from "./home.module.scss";
import Logo from "../../../assets/icons/logo";

const Home = ({ setSetting }) => {
  return (
    <>
      <div className={style.customFlexContainer}>
        <CaptureScreenshot />
        <ScreenRecording />
        <InstantReplay />
      </div>
      <div className={style.lowerDiv}>
        <div
          className={style.settingContainer}
          onClick={() => setSetting(true)}
        >
          <SettingIcon />
          <p> Settings</p>
        </div>
        <p>Go to App</p>
      </div>
    </>
  );
};

export default Home;
