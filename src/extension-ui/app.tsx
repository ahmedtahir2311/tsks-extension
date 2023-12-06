import React, { useEffect, useState } from "react";
import CaptureScreenshot from "./components/capture-screenshot";
import ScreenRecording from "./components/screen-recording";
import Logo from "../assets/icons/logo";
import InstantReplay from "./components/instant-replay";
import SettingIcon from "../assets/icons/setting-icon";
import { Checkbox, TextField } from "../components";
import Button from "../components/button-custom";

import style from "./extension-menu.module.scss";
import Home from "./components/home/home";
import Setting from "./components/setting";

const App = () => {
  return (
    <>
      <Home />  
      {/* <Setting /> */}
    </>
  );
};

export default App;
