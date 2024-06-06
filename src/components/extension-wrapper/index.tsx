import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { CROSSCHECK_WEBSITE } from "../../constants/secrets";
import SettingIcon from "../../assets/icons/setting-icon";
import logo from "../../assets/icons/cross-logo.svg";

import style from "./extension-wrapper.module.scss";
import gif from "../../assets/videos/browser.gif";

const ExtensionWrapper = ({ children }) => {
  const navigate = useNavigate();
  const [isTabEmpty, setIsTabEmpty] = useState(false);
  const [isTabLoading, setIsTabLoading] = useState(false);

  useEffect(() => {
    const queryInfo = { active: true, currentWindow: true };

    chrome.tabs.query(queryInfo, function (tabs) {
      const currentTab = tabs[0];
      console.log("i am query");

      if (
        currentTab &&
        !currentTab.url.includes("chrome://") &&
        currentTab.url !== ""
      ) {
        if (currentTab.status !== "complete") {
          setIsTabLoading(true);
        }
        setIsTabEmpty(false);
      } else {
        setIsTabEmpty(true);
        setIsTabLoading(false);
      }
    });

    const listener = (tabId, changeInfo, tab) => {
      console.log("i am listener", { tabId, changeInfo, tab });
      if (changeInfo.status) {
        if (changeInfo.status === "complete") {
          setIsTabLoading(false);
        } else {
          setIsTabLoading(true);
        }

        if (tab.url === "" || tab.url.includes("chrome://")) {
          setIsTabEmpty(true);
        } else {
          setIsTabEmpty(false);
        }
      }
    };

    chrome.tabs.onUpdated.addListener(listener);

    return () => {
      chrome.tabs.onUpdated.removeListener(listener);
    };
  }, []);

  return (
    <>
      <div className={style.customFlexContainer}>
        <img src={logo} alt="logo" className={style.logo} />
        {!isTabEmpty && !isTabLoading ? (
          children
        ) : (
          <div className={style.centerGif}>
            <img src={gif} height={100} />
            <p className={style.inActive}>
              {!isTabLoading
                ? "Navigate to any website to record a check"
                : "Please wait while the page loads..."}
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
