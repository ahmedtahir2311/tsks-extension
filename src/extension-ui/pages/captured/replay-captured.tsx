import { useEffect, useRef, useState } from "react";

import PauseIcon from "../../../assets/icons/pause-icon";
import PlayIcon from "../../../assets/icons/play-icon";

import style from "./captured.module.scss";

const CapturedVideo = ({ imageURL }) => {
  return (
    <div className={style.main}>
      <p className={style.text}>Instant Replay</p>

      <div className={style.videoContainer}>
        <div className={style.imgWrapper}>
          <img src={imageURL} alt='img' />
        </div>
        <p className={style.duration}>Preview </p>
      </div>
    </div>
  );
};

export default CapturedVideo;
