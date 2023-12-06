import React, { useEffect, useRef, useState } from "react";

import style from "./style.module.scss";

const VideoPlayer = ({ data }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    <div className={style.videoWrapper}>
      <video ref={videoRef}>
        <source src={data} />
        Your browser does not support the video tag.
      </video>
      <p> controller will be made here</p>
    </div>
  );
};

export default VideoPlayer;
