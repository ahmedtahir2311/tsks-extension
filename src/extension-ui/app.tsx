import React, { useEffect, useState } from "react";
import CaptureScreenshot from "./components/capture-screenshot";
import ScreenRecording from "./components/screen-recording";
import Logo from "../assets/icons/logo";
import InstantReplay from "./components/instant-replay";
import SettingIcon from "../assets/icons/setting-icon";
import style from "./extension-menu.module.scss";

const App = () => {
  return (
    <>
      {/* {JSON.stringify(location)} */}
      <div className={style.body}>
        <div className={style.logo}>
          <Logo />
        </div>
        <div className={style.customFlexContainer}>
          <CaptureScreenshot />
          <ScreenRecording />
          <InstantReplay />
        </div>

        <div className={style.lowerDiv}>
          <div className={style.settingContainer}>
            <SettingIcon />
            <p> Settings</p>
          </div>
          <p>Go to App</p>
        </div>
      </div>
    </>
  );
};

export default App;
