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
    enableMic: false,
    isSelecting: false,
    isDelayed: false,
    isCaptured: false,
    delay: 0,
    type: "",
    capturedUrl: "",
  });

  const [recordTimes, setRecordTimes] = useState({
    recStartTime: 0,
    pauseTimes: [],
    resumeTimes: [],
  });

  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    (async () => {
      const states = await reduxStore.getStates("");
      const capturingState = states.capturingState;
      const { recordingStartTime, pauseTimes, resumeTimes } = states;
      console.log(
        recordingStartTime,
        pauseTimes,
        resumeTimes,
        capturingState.type
      );
      capturingState.type !== "Screenshot" &&
        setRecordTimes({
          recStartTime: recordingStartTime,
          pauseTimes,
          resumeTimes,
        });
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
          states={{ ...capturingState, recordTimes }}
          isActive={isActive}
          setIsActive={setIsActive}
        />
      )}

      <Buttons
        states={{ ...capturingState }}
        setCapturingState={setCapturingState}
        isActive={isActive}
        setIsActive={setIsActive}
      />
    </div>
  );
};

export default ExtensionCapturing;
