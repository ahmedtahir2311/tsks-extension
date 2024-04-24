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

export interface HomeProps {
  extensionSetting: ExtensionSettingsTypes;
  onUrlAddition: () => void;
}
const Home = ({ extensionSetting, onUrlAddition }: HomeProps) => {
  const navigate = useNavigate();

  // const [Iframe, setIframe] = useState(false);

  const showIframe = async () => {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      // Ensure there is at least one tab
      if (tabs.length > 0) {
        const activeTabId = tabs[0].id;

        // Send a message to the content script of the active tab
        chrome.tabs.sendMessage(activeTabId, {
          action: "iframe",
          showIframe: true,
        });
      }
    });
  };

  return (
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
        onClick={() => {
          showIframe();
        }}
      >
        Show Iframe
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
  );
};

export default Home;
