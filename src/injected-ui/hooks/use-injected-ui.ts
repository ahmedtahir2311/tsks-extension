import { useState, useEffect } from "react";

const useInjectedUI = () => {
  const [uiState, setUiState] = useState({ ui: "default", state: {} });

  useEffect(() => {
    function handleMessages(request) {
      switch (request?.action) {
        case "startSelection":
          setUiState({
            ui: "startSelection",
            state: {
              ...request.data,
            },
          });
          break;
        case "recordingStarted":
          setUiState({
            ui: "recordingStarted",
            state: {
              ...request.data,
            },
          });
          break;
        case "captureScreenShot":
          setUiState({
            ui: "captureScreenShot",
            state: {
              data: request.data.captureUrl,
            },
          });
          break;
        case "captureFullPageScreenshot":
          setUiState({
            ui: "captureScreenShot",
            state: {
              imageUrls: request.data.imageUrls,
            },
          });
          break;
        case "showInstantReplayPlayer":
          setUiState({
            ui: "showInstantReplayPlayer",
            state: {
              events: request.data,
            },
          });
          break;
        case "saveVideo":
          setUiState({
            ui: "saveVideo",
            state: {
              data: request?.data,
              type: request?.type,
              recStartTime: request?.recStartTime,
              recEndTime: request?.recEndTime,
              pauseTimes: request?.pauseTimes,
              resumeTimes: request?.resumeTimes,
            },
          });
          break;
        case "startScreenTimer":
          setUiState({
            ui: "startScreenTimer",
            state: { ...request?.data },
          });
          break;
        case "startRecordingTimer":
          setUiState({
            ui: "startRecordingTimer",
            state: {},
          });
          break;
        case "reset":
          reset();
          break;
        default:
          break;
      }
    }

    chrome.runtime?.onMessage?.addListener(handleMessages);

    return () => chrome.runtime?.onMessage?.removeListener(handleMessages);
  }, []);

  const reset = () => {
    setUiState({
      ui: "default",
      state: {},
    });
  };

  return { uiState, reset };
};

export default useInjectedUI;
