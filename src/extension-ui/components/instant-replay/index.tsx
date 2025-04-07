import { useEffect, useState } from "react";

import { HomeProps } from "../../pages/home/home";
import { addUrl, updateExtension } from "../../../api/v1/api-services";

import InstantReplayIcon from "../../../assets/icons/instant-replay-time.svg";
import InstantReplayDisabled from "../../../assets/icons/instant-replay-time-disabled.svg";

import style from "./instant-replay.module.scss";
import { handleStartInstantReplay, showInstantReplay } from "../../../common";

const InstantReplay = ({
  extensionSetting,
  onUrlAddition,
  isSelecting,
}: HomeProps) => {
  const [state, setState] = useState("not-available");

  useEffect(() => {
    const getInstantReplayState = async () => {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tabs.length > 0) {
        const activeTabUrl: string = tabs[0].url;
        let newState = "not-available";
        if (!extensionSetting?.instantReplay) {
          newState = "disabled";
        } else if (
          extensionSetting?.alwaysEnableUrls
            .map((url) => activeTabUrl.startsWith(url))
            .includes(true)
        ) {
          newState = "available";
        }
        setState(newState);
      }
    };

    getInstantReplayState();
  }, [extensionSetting?.alwaysEnableUrls, extensionSetting?.instantReplay]);

  const handleTurnOn = async () => {
    try {
      await updateExtension({
        ...extensionSetting,
        instantReplay: true,
      });
      await onUrlAddition();
      setState("available");
      await sendMessage();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEnableUrl = async () => {
    const tabs = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (tabs.length) {
      const activeTabUrl: string = tabs[0].url;
      const parsedUrl = new URL(activeTabUrl);
      const url = { newUrl: parsedUrl.origin };
      try {
        await addUrl(url);
        await onUrlAddition();
        setState("available");
        await sendMessage();
      } catch (error) {
        console.error(error);
      }
    }
  };

  const sendMessage = async () => {
    await handleStartInstantReplay();
  };

  return (
    // <div
    //   className={`${style.dottedLine} ${
    //     (state !== "available" || isSelecting) && style["not-available"]
    //   }`}
    // >
    //   <div
    //     className={style.titleContainer}
    //     onClick={() => {
    //       if (state === "available") {
    //         showInstantReplay();
    //         window.close();
    //       }
    //     }}
    //   >
    //     {/* <img
    //       src={
    //         state === "available" ? InstantReplayIcon : InstantReplayDisabled
    //       }
    //       style={{width: "24px"}}
    //     /> */}
    //     <p>Instant Replay</p>
    //     {state === "not-available" && (
    //       <p className={style.text} onClick={handleEnableUrl}>
    //         Enable for this site
    //       </p>
    //     )}
    //     {state === "disabled" && (
    //       <p className={style.text} onClick={handleTurnOn}>
    //         Turn on
    //       </p>
    //     )}
    //   </div>
    // </div>

    <div
      className={`${style.dottedLine}
    
      `}
    >
      <div
        className={style.titleContainer}
        onClick={() => {
          if (state === "available") {
            showInstantReplay();
            window.close();
          }
        }}
      >
        {state === "not-available" ? (
          <p className="" onClick={handleEnableUrl}>
            Enable IR
            {/* for this site */}
          </p>
        ) : state === "disabled" ? (
          <p onClick={handleTurnOn}>Turn on IR 
          {/* Instant Replay */}
          </p>
        ) : (
          <p>Instant Replay</p>
        )}
      </div>
    </div>
  );
};

export default InstantReplay;
