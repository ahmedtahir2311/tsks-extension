import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { CROSSCHECK_WEBSITE } from "../../constants/secrets";
import SettingIcon from "../../assets/icons/setting-icon";
import logo from "../../assets/icons/cross-logo.svg";

import style from "./extension-wrapper.module.scss";
import gif from "../../assets/videos/browser.gif";
import TimerDelayExtension from "../../extension-ui/components/extension-capturing";

const ExtensionWrapper = ({ children, capturingState, setCapturingState }) => {
  const navigate = useNavigate();
  const [isTabEmpty, setIsTabEmpty] = useState(false);

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      var currentTab = tabs[0];
      if (currentTab) {
        if (currentTab.url.includes("chrome://") || currentTab.url === "") {
          setIsTabEmpty(true);
        } else {
          setIsTabEmpty(false);
        }
      }
    });
  }, []);

  return capturingState.isDelayed || capturingState.isCaptured ? (
    <TimerDelayExtension
      capturingState={capturingState}
      setCapturingState={setCapturingState}
    />
  ) : (
    <>
      <div className={style.customFlexContainer}>
        <img src={logo} alt="logo" className={style.logo} />
        {!isTabEmpty ? (
          children
        ) : (
          <div className={style.centerGif}>
            <img src={gif} height={100} />
            <p className={style.inActive}>
              Navigate to any website to record a check
            </p>
          </div>
        )}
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
  );
};

export default ExtensionWrapper;
