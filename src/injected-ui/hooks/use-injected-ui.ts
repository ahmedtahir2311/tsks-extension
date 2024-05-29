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
        case "showInstantReplayPlayer":
          setUiState({
            ui: "showInstantReplayPlayer",
            state: {
              events: request.data,
            },
          });
          break;
        case "startScreenTimer":
          setUiState({
            ui: "startScreenTimer",
            state: { ...request?.data },
          });
          break;
        case "reset":
          reset();
          break;

        case "extensionState":
          if (
            request.state === "tabRecording" ||
            request.state === "desktopRecording"
          ) {
            setUiState({
              ui: "recordingStarted",
              state: {},
            });
          } else if (request.state === "delay") {
            setUiState({
              ui: "startRecordingTimer",
              state: {},
            });
          } else if (request.state === "captured") {
            setUiState({
              ui: "saveVideo",
              state: {},
            });
          } else if (request.state === "selecting") {
            setUiState({
              ui: "startSelection",
              state: {},
            });
          } else if (request.state === "/" || request.state === "capturing") {
            reset();
          }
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
