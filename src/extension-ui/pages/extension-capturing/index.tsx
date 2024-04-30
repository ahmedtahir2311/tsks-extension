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
    capturedUrl: "",
  });

  useEffect(() => {
    (async () => {
      const capturingState = await reduxStore.getStates("capturingState");
      console.log("i am redux Capturing State", { capturingState });
      setCapturingState(capturingState);
    })();
  }, []);

  return (
    <div className={style.main}>
      <Text type={capturingState.type} states={{ ...capturingState }} />
      {(capturingState.delay || capturingState.capturedUrl) && (
        <View
          states={{ ...capturingState }}
          capturedUrl={capturingState.capturedUrl}
        />
      )}
      <Buttons setCapturingState={setCapturingState} />
    </div>
  );
};

export default ExtensionCapturing;
