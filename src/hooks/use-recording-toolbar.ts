import { useEffect, useMemo, useState } from "react";

import { reduxStore } from "../utils/redux-store.util";
import {
  getInitialSeconds,
  stopScreenRecording,
  toggleAudioMic,
  toggleFloatingToolbar,
  toggleRecording,
  toggleVideoCam,
} from "../common";
import localstorage from "../utils/localstorage";

const useRecordingToolbar = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showCam, setShowCam] = useState(false);
  const [isFloatingToolbar, setIsFloatingToolbar] = useState(true);
  console.log("isFloatingToolbar in hook", isFloatingToolbar)
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    getRecordingData();
    getInitialRecordingSeconds();

    const listener = (request) => {

      // change actions
      if (request?.action === "toolbarChange") {
        console.log("request", request);
        setIsMuted(request?.isMuted);
        setShowCam(request?.showCam);
        setIsPaused(request?.isPaused);
        setIsFloatingToolbar(request?.isFloatingToolbar);
      } else if (request?.action === "recordingTime") {
        setSeconds(request?.seconds);
      }
    };

    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  useEffect(() => {
    (async () => {
      const settings: any = await localstorage.get("settings");
      console.log("settings in hook", settings)
      setIsFloatingToolbar(settings?.floatingIconVisible);
    })();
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
    toggleVideoCam();
  };

  const handleToggleFloatingToolbar = (value?: boolean) => {
    console.log("got value inside the hook to be:", value)
    toggleFloatingToolbar(value);
  };

  const getRecordingData = async () => {
    const states = await reduxStore.getStates("recording");
    setIsPaused(states.isPaused);
    setIsMuted(states.isMuted);
    setShowCam(states.showCam);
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
    showCam,
    recordingTime,
    handlePause,
    handleStopRecording,
    handleMute,
    handleCam,
    isFloatingToolbar,
    handleToggleFloatingToolbar
  };
};

export default useRecordingToolbar;
