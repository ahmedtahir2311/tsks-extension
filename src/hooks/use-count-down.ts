import { useEffect, useState } from "react";

import { getCountDownType, getCountDownValue } from "../common";

const useCountDown = () => {
  const [countDown, setCountDown] = useState(-1);
  const [type, setType] = useState("screenshot");

  useEffect(() => {
    getCurrentValue();
    getCurrentType();

    function listenForCountDown(request) {
      if (request?.action === "countDownChange")
        setCountDown(request?.countdownValue);
    }

    chrome.runtime.onMessage.addListener(listenForCountDown);
    () => chrome.runtime.onMessage.removeListener(listenForCountDown);
  }, []);

  const getCurrentValue = async () => {
    const seconds: any = await getCountDownValue();

    setCountDown(seconds.data);
  };

  //getting the Type of Delay  //screenshot or video
  const getCurrentType = async () => {
    const type: any = await getCountDownType();
    setType(type.data);
  };

  return { countDown, type };
};

export default useCountDown;
