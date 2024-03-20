import React, { useEffect, useState } from "react";
import InstantReplayIcon from "../../../assets/icons/instant-replay-icon";
import style from "./instant-replay.module.scss";
import { showModalByType } from "../../../common";
import { HomeProps } from "../../pages/home/home";
import { addUrl } from "../../../api/v1/myApi";
import { ModalActionEnum } from "../../../enums/ModalActionEnum.enum";

const InstantReplay = ({ extensionSetting, onUrlAddition }: HomeProps) => {

  const [showAlwaysEnableSpan, setShowAlwaysEnableSpan] = useState<boolean>(true);
  const [currentTabUrl, setCurrentTabUrl] = useState<string>("")

  useEffect(() => {
    const logActiveTabUrl = async () => {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs.length > 0) {
        const activeTabUrl: string = tabs[0].url;
        setCurrentTabUrl(activeTabUrl)
        const matchedUrl: string = extensionSetting?.alwaysEnableUrls.find(url => activeTabUrl.startsWith(url));
        setShowAlwaysEnableSpan(!matchedUrl);
      }
    };

    logActiveTabUrl();
  }, [extensionSetting?.alwaysEnableUrls]);

  const handleEnableUrlClick = async () => {
    if (currentTabUrl) {
      try {
        const url = { newUrl: currentTabUrl };
        const res = await addUrl(url)
        onUrlAddition(res)
      } catch (error) {
        console.log("error:", error)
      }
    }
  };

  return (
    <div className={style.outerContainer}>
      <div
        className={`${(!extensionSetting?.instantReplay || showAlwaysEnableSpan) ? style.disabled : style.customContainer}`}
        // onClick={() => {
        //   if (extensionSetting?.instantReplay) {
        //     showModalByType(ModalActionEnum.PLAY_INSTANT_REPLAYS);
        //   }
        // }}
      >
        <InstantReplayIcon />
        <p className={style.containerText}>Instant Replay</p>
      </div>
      {showAlwaysEnableSpan && (
        <span className={style.spanClass} onClick={handleEnableUrlClick}>Enable for this site</span>
      )}
    </div>
  );
};

export default InstantReplay;
