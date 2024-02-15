import React, { useEffect } from "react";
import { ImageEditor } from "../../components";
import BasePlayer from "../../components/base-player";
import { VideoPlayerEnum } from "../../enums/VideoPlayer.enum";

const ViewInfo = ({ type, data }) => {
  return (
    <>
          {type === "captureScreenShot" ? (
            <ImageEditor data={data} />
          ) : type === "screenRecording" ? (
              <div style={{
                flex: 1,
                height: "100%",
              }}>
                <BasePlayer type={VideoPlayerEnum.VIDEO} source={data} />
              </div>
          ) : type === "playInstantReplays" ? (
            <BasePlayer type={VideoPlayerEnum.INSTANT_REPLAY} source={data} />
          ) : (
            <></>
          )}
    </>
  );
};

export default ViewInfo;
