import React, { useEffect } from "react";

import style from "./style.module.scss";
import { ImageEditor, RrWebVideoPlayer, VideoPlayer } from "../../components";
const ViewInfo = ({ type, data }) => {
  return (
    <>
      <div className={style.mainContainer}>
        <div className={style.flexDiv}>
          {type === "captureScreenShot" ? (
            <ImageEditor data={data} />
          ) : type === "screenRecording" ? (
            <VideoPlayer data={data} />
          ) : type === "playInstantReplays" ? (
            <RrWebVideoPlayer data={data} />
          ) : (
            <></>
          )}
        </div>
      </div>
    </>
  );
};

export default ViewInfo;
