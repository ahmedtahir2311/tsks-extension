import React, { useEffect } from "react";

import style from "./style.module.scss";
import { ImageEditor, RrWebVideoPlayer, VideoPlayer } from "../../components";
import BasePlayer from "../../components/base-player";
import { VideoPlayerEnum } from "../../enums/VideoPlayer.enum";
const ViewInfo = ({ type, data }) => {
  return (
    <>
    <>something</>
      <div className={style.mainContainer}>
        <div className={style.flexDiv}>
          {type === "captureScreenShot" ? (
            <ImageEditor data={data} />
          ) : type === "screenRecording" ? (
            <BasePlayer type={VideoPlayerEnum.VIDEO} source={data} />
          ) : type === "playInstantReplays" ? (
            <BasePlayer type={VideoPlayerEnum.INSTANT_REPLAY} source={data} />
          ) : (
            <></>
          )}
        </div>
      </div>
    </>
  );
};

export default ViewInfo;
