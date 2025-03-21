import { useEffect, useMemo, useState } from "react";

import { reduxStore } from "../utils/redux-store.util";
import {
  getInitialSeconds,
  stopScreenRecording,
  toggleAudioMic,
  toggleRecording,
  toggleCam
} from "../common";

const useRecordingToolbar = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isCamOff, setIsCamOff] = useState(true);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    getRecordingData();
    getInitialRecordingSeconds();

    const listener = (request) => {
      // change actions
      if (request?.action === "toolbarChange") {
        setIsMuted(request?.isMuted);
        setIsCamOff(request?.isCamOff);
        setIsPaused(request?.isPaused);
      } else if (request?.action === "recordingTime") {
        setSeconds(request?.seconds);
      }
    };

    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  const handlePause = async () => {
    toggleRecording();
  };

  const handleStopRecording = () => {
    stopScreenRecording();
  };

  const handleMute = () => {
    toggleAudioMic();
  };
  const handleCam = () => {
    toggleCam();
  };

  const getRecordingData = async () => {
    const states = await reduxStore.getStates("recording");
    setIsPaused(states.isPaused);
    setIsMuted(states.isMuted);
    setIsCamOff(states.isCamOff);
  };
  const getInitialRecordingSeconds = async () => {
    const seconds: any = await getInitialSeconds();
    setSeconds(seconds);
  };

  const recordingTime = useMemo(() => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }, [seconds]);

  return {
    isPaused,
    isMuted,
    isCamOff,
    recordingTime,
    handlePause,
    handleStopRecording,
    handleMute,
    handleCam
  };
};

export default useRecordingToolbar;
