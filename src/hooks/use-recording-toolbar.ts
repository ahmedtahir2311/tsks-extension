import { useEffect, useMemo, useState } from 'react';

import { reduxStore } from '../utils/redux-store.util';
import {
  stopScreenRecording,
  toggleAudioMic,
  toggleRecording,
} from '../common';

const useRecordingToolbar = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    getRecordingData();

    const listener = (request) => {
      // change actions
      if (request?.action === 'toolbarChange') {
        setIsMuted(request?.state?.isMuted);
        setIsPaused(request?.state?.isPaused);
      } else if (request?.action === 'recordingTime') {
        setSeconds(request?.seconds);
      }
    };

    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  const handlePause = async () => {
    setIsPaused((pre) => !pre);
    toggleRecording();
  };

  const handleStopRecording = () => {
    stopScreenRecording();
  };

  const handleMute = () => {
    toggleAudioMic();
  };

  const getRecordingData = async () => {
    const states = await reduxStore.getStates('recording');
    setIsPaused(states.isPaused);
    setIsMuted(states.isMuted);
  };

  const recordingTime = useMemo(() => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds
      .toString()
      .padStart(2, '0')}`;
  }, [seconds]);

  return {
    isPaused,
    isMuted,
    recordingTime,
    handlePause,
    handleStopRecording,
    handleMute,
  };
};

export default useRecordingToolbar;
