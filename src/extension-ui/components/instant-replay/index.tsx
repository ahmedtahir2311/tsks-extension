import React from "react";
import InstantReplayIcon from "../../../assets/icons/instant-replay-icon";
import style from "./instant-replay.module.scss";
const InstantReplay = () => {
  return (
    <div className={style.customContainer}>
      <InstantReplayIcon />
      <p className={style.containerText}>Instant Replay</p>
    </div>
  );
};

export default InstantReplay;
