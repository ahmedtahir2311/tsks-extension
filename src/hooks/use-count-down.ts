import { useEffect, useState } from "react";

import { getCountDownType, getCountDownValue, getDimensions } from "../common";

const useCountDown = () => {
  const [countDown, setCountDown] = useState(-1);
  const [type, setType] = useState("screenshot");
  const [selectedArea, setSelectedArea] = useState({});
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  console.log("isTimerPaused", isTimerPaused)
  useEffect(() => {
    getCurrentValue();
    getCurrentType();

    function listenForCountDown(request) {
      if (request?.action === "countDownChange" && !isTimerPaused){
        setCountDown(request?.countdownValue);
      }
    }
    
    chrome.runtime.onMessage.addListener(listenForCountDown);
    return () => chrome.runtime.onMessage.removeListener(listenForCountDown);
  }, [isTimerPaused]);

  const getCurrentValue = async () => {
    const seconds: any = await getCountDownValue();
    console.log("seconds", seconds)
    const dimensions: any = await getDimensions();
    setSelectedArea(dimensions.data);
    setCountDown(seconds.data);
  };

  //getting the Type of Delay  //screenshot or video
  const getCurrentType = async () => {
    const type: any = await getCountDownType();
    setType(type.data);
  };

  return { countDown, type, selectedArea, toggleTimer: () => setIsTimerPaused(!isTimerPaused) };
};

export default useCountDown;
