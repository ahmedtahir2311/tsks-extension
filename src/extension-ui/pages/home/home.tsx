import React, { useEffect, useState } from "react";
import CaptureScreenshot from "../../components/capture-screenshot";
import ScreenRecording from "../../components/screen-recording";
import InstantReplay from "../../components/instant-replay";
import ExtensionCapturing from "../extension-capturing";
import SettingIcon from "../../../assets/icons/setting-icon";
import logo from "../../../assets/icons/cross-logo.svg";

import style from "./home.module.scss";
import { useNavigate } from "react-router-dom";
import { CROSSCHECK_WEBSITE } from "../../../constants/secrets";
import { ExtensionSettingsTypes } from "../../../types/extension-data-types";
import { reduxStore } from "../../../utils/redux-store";

export interface HomeProps {
  extensionSetting: ExtensionSettingsTypes;
  onUrlAddition: () => void;
}
const Home = ({ extensionSetting, onUrlAddition }: HomeProps) => {
  const [capturingState, setCapturingState] = useState({
    isCapturing: false,
    captured: false,
  });

  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const capturingState = await reduxStore.get("capturingState");
      setCapturingState(capturingState);
    })();
  }, []);

  console.log(capturingState);

  return !capturingState?.isCapturing && !capturingState?.captured ? (
    <>
      <div className={style.customFlexContainer}>
        <img src={logo} alt="logo" className={style.logo} />
        <CaptureScreenshot />
        <ScreenRecording />
        <InstantReplay
          onUrlAddition={onUrlAddition}
          extensionSetting={extensionSetting}
        />
      </div>

      <button
        onClick={async () => {
          console.log(await reduxStore.get());
        }}
      >
        get states
      </button>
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
  ) : (
    <>
      <ExtensionCapturing
        capturingState={capturingState}
        setCapturingState={setCapturingState}
      />
    </>
  );
};

export default Home;
