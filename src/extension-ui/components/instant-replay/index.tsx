import React from "react";
import InstantReplayIcon from "../../../assets/icons/instant-replay-icon";
import style from "./instant-replay.module.scss";
import { showModalByType } from "../../../common";
const InstantReplay = () => {
  return (
    <div
      className={style.customContainer}
      onClick={() => {
        showModalByType("playInstantReplays");
      }}
    >
      <InstantReplayIcon />
      <p className={style.containerText}>Instant Replay</p>
    </div>
  );
};

export default InstantReplay;
