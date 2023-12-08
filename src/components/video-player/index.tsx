import React, { useEffect, useRef, useState } from "react";

import style from "./style.module.scss";

const VideoPlayer = ({ data }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className={style.videoWrapper}>
      <video ref={videoRef} controls>
        <source src={data.url} />
        Your browser does not support the video tag.
      </video>
      {/* this Portion is for Custom Controllers */}
    </div>
  );
};

export default VideoPlayer;
