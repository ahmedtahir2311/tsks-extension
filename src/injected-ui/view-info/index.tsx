import React, { useEffect, useState } from "react";
import { ImageEditor } from "../../components";
import BasePlayer from "../../components/base-player";
import { VideoPlayerEnum } from "../../enums/VideoPlayer.enum";
import '../../assets/extension-main.css';

const ViewInfo = ({ type, data }) => {
  const [base64Image, setBase64Image] = useState('');
  useEffect(() => {
    if (type === "captureScreenShot") {

      const timeout = setTimeout(() => {
        setBase64Image(data);
      }, 500);

      return () => clearTimeout(timeout);
    }
  }, []);
  return (
    <>
      {type === "captureScreenShot" ? (
        <ImageEditor base64Image={base64Image} />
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
