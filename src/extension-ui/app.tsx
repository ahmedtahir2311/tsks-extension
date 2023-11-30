import React, { useEffect, useState } from "react";
import CaptureScreenshot from "./components/capture-screenshot";
import ScreenRecording from "./components/screen-recording";
import Logo from "../assets/icons/logo";
import InstantReplay from "./components/instant-replay";
import SettingIcon from "../assets/icons/setting-icon";

const App = () => {
  return (
    <>
      {/* {JSON.stringify(location)} */}
      <div className="data-body p-5">
        <div className="mb-5">
          <Logo />
        </div>
        <div className="flex flex-col gap-5 justify-center mb-4">
          <CaptureScreenshot />
          <ScreenRecording />
          <InstantReplay />
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-2.5 cursor-pointer">
            <SettingIcon />
            <p className="text-base font-semibold	text-neutral-700"> Settings</p>
          </div>
          <p className="text-base font-semibold	text-neutral-700 cursor-pointer	">
            Go to App
          </p>
        </div>
      </div>
    </>
  );
};

export default App;
