import React, { useMemo } from "react";

import style from "../style.module.scss";

const Text = ({ type, states }) => {
  const { isDelayed, isCaptured, isRecording, isPaused, isRecorded } = states;

  const text = useMemo(() => {
    switch (true) {
      case isDelayed:
        return type === "Screenshot"
          ? `Screenshot will be Captured in`
          : `Recording will start in`;

      case isCaptured:
        return `Screenshot Captured `;

      case isRecorded:
        return `Video Recorded`;

      case isRecording:
        return `Recording...`;

      case isPaused:
        return `Paused`;

      default:
        return "Default text";
    }
  }, [type, isDelayed, isCaptured, isRecording, isPaused, isRecorded]);

  return <p className={style.text}> {text} </p>;
};

export default Text;
