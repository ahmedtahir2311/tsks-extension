import React, { useEffect, useState } from "react";
import CaptureScreenshot from "../../components/capture-screenshot";
import ScreenRecording from "../../components/screen-recording";
import InstantReplay from "../../components/instant-replay";
import SettingIcon from "../../../assets/icons/setting-icon";
import logo from "../../../assets/icons/cross-logo.svg";

import style from "./home.module.scss";
import { useNavigate } from "react-router-dom";
import { CROSSCHECK_WEBSITE } from "../../../constants/secrets";
import { ExtensionSettingsTypes } from "../../../types/extension-data-types";
import { reduxStore } from "../../../utils/redux-store.util";
import TimerDelayExtension from "../../components/extension-capturing";

export interface HomeProps {
  extensionSetting: ExtensionSettingsTypes;
  onUrlAddition: () => void;
}
const Home = ({ extensionSetting, onUrlAddition }: HomeProps) => {
  const navigate = useNavigate();
  const [capturingState, setCapturingState] = useState({
    isSelecting: false,

    isDelayed: false,
    isCaptured: false,
    delay: 0,
    type: "",
    URL: "",
  });

  useEffect(() => {
    (async () => {
      const capturingState = await reduxStore.getStates("capturingState");
      setCapturingState(capturingState);
    })();
  }, []);
  return (
    <>
      {capturingState.isDelayed || capturingState.isCaptured ? (
        <TimerDelayExtension
          capturingState={capturingState}
          setCapturingState={setCapturingState}
        />
      ) : (
        <>
          <div className={style.customFlexContainer}>
            <img src={logo} alt="logo" className={style.logo} />
            <CaptureScreenshot
              isSelecting={!!capturingState.isSelecting}
              setSelecting={setCapturingState}
            />
            <ScreenRecording />
            <InstantReplay
              onUrlAddition={onUrlAddition}
              extensionSetting={extensionSetting}
              // isSelecting={capturingState.isSelecting}
            />
          </div>
          <div className={style.lowerDiv}>
            <div
              className={style.settingContainer}
              onClick={() => navigate("/settings")}
            >
              <SettingIcon />
              <p> Settings</p>
            </div>
            <p
              style={{
                cursor: "pointer",
              }}
              onClick={() => window.open(CROSSCHECK_WEBSITE, "_blank")}
            >
              Go to App
            </p>
          </div>
        </>
      )}
    </>
  );
};

export default Home;
