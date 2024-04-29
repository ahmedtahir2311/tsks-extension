import React, { useMemo } from "react";

import style from "../style.module.scss";

const Text = ({ type, states }) => {
  const { isDelayed, isCaptured, isRecording, isPaused } = states;

  const text = useMemo(() => {
    switch (true) {
      case isDelayed:
        return type === "Screenshot"
          ? `Screenshot will be Captured in`
          : `Recording will start in`;

      case isCaptured:
        return type === "Screenshot"
          ? `Screenshot Captured `
          : `Video Recorded`;

      case isRecording:
        return `Recording...`;

      case isPaused:
        return `Paused`;

      default:
        return "Default text";
    }
  }, [type]);

  return <p className={style.text}> {text} </p>;
};

export default Text;
