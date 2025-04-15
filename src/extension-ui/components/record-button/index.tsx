import { useEffect, useState } from "react";

import { HomeProps } from "../../pages/home/home";
import { addUrl, updateExtension } from "../../../api/v1/api-services";

import InstantReplayIcon from "../../../assets/icons/instant-replay-time.svg";
import InstantReplayDisabled from "../../../assets/icons/instant-replay-time-disabled.svg";

import style from "./instant-replay.module.scss";
import { handleStartInstantReplay, showInstantReplay } from "../../../common";

const InstantReplay = ({
  extensionSetting,
  onUrlAddition,
  isSelecting,
}: HomeProps) => {
  <div>
    Record
  </div>
};

export default InstantReplay;
