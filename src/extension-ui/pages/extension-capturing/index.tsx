import React, { useEffect, useState } from "react";

import Text from "./text";
import View from "./view";
import Buttons from "./buttons";
import { reduxStore } from "../../../utils/redux-store.util";

import style from "./style.module.scss";

const ExtensionCapturing = () => {
  const [capturingState, setCapturingState] = useState({
    isSelecting: false,
    isDelayed: false,
    isCaptured: false,
    delay: 0,
    type: "",
    URL: "",
  });

  useEffect(() => {
    (async () => {
      const capturingState = await reduxStore.getStates("capturingState");
      setCapturingState(capturingState);
    })();
  }, []);

  const { isDelayed, isCaptured, delay, type, URL } = capturingState;

  return (
    <div className={style.main}>
      <Text
        type={type}
        states={{
          isDelayed,
          isCaptured,
        }}
      />
      <View
        delay={delay}
        states={{
          isDelayed,
          isCaptured,
        }}
        capturedUrl={URL}
      />
      <Buttons setCapturingState={setCapturingState} />
    </div>
  );
};

export default ExtensionCapturing;
