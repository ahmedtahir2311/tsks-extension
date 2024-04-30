import React, { useEffect, useState } from "react";

import Text from "./text";
import View from "./view";
import Buttons from "./buttons";
import { reduxStore } from "../../../utils/redux-store.util";

import style from "./style.module.scss";

const ExtensionCapturing = () => {
  const [capturingState, setCapturingState] = useState({
    isRecording: false,
    isPaused: false,
    isRecorded: false,
    totalSeconds: 0,
    enableMic: false,

    isSelecting: false,
    isDelayed: false,
    isCaptured: false,
    delay: 0,
    type: "",
    capturedUrl: "",
  });

  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    (async () => {
      const capturingState = await reduxStore.getStates("capturingState");
      console.log("i am redux Capturing State", { capturingState });
      setCapturingState(capturingState);
    })();
  }, []);

  //for Video Recording
  useEffect(() => {
    setIsActive(capturingState.isRecording);
  }, [capturingState.isRecording]);

  return (
    <div className={style.main}>
      <Text type={capturingState.type} states={{ ...capturingState }} />

      {(capturingState.isDelayed ||
        capturingState.isCaptured ||
        capturingState.isRecording ||
        capturingState.isPaused ||
        capturingState.isRecorded) && (
        <View
          states={{ ...capturingState }}
          isActive={isActive}
          setIsActive={setIsActive}
        />
      )}

      <Buttons
        states={{ ...capturingState }}
        setCapturingState={setCapturingState}
        // isActive={isActive}
        // setIsActive={setIsActive}
      />
    </div>
  );
};

export default ExtensionCapturing;
