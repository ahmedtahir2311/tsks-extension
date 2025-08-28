import { useEffect, useState } from "react";

import { getCountDownType, getCountDownValue, getDimensions, toggleCountdown } from "../common";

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
      if (request?.action === "countDownChange"){
        setCountDown(request?.countdownValue);
        if (request?.isPaused !== undefined) {
          setIsTimerPaused(request.isPaused);
        }
      }
      if (request?.action === "countDownPaused") {
        setIsTimerPaused(true);
        if (request?.countdownValue !== undefined) {
          setCountDown(request.countdownValue);
        }
      }
      if (request?.action === "countDownResumed") {
        setIsTimerPaused(false);
        if (request?.countdownValue !== undefined) {
          setCountDown(request.countdownValue);
        }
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

  const handleTogglePause = async () => {
    try {
      await toggleCountdown();
    } catch (error) {
      console.error("Failed to toggle countdown:", error);
    }
  };

  return { countDown, type, selectedArea, isTimerPaused, toggleTimer: handleTogglePause };
};

export default useCountDown;
