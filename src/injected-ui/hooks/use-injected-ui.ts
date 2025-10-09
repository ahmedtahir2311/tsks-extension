import { useState, useEffect } from "react";
import { getInitialExtensionState as _getInitialExtensionState } from "../../common/index";
import { toast } from "react-toastify";

const useInjectedUI = () => {
  const [uiState, setUiState] = useState({ ui: "default", state: {} });
  const [isTemporarilyHidden, setIsTemporarilyHidden] = useState(false);

  const temporarilyHideUI = () => {
    setIsTemporarilyHidden(true);
    setTimeout(() => {
      setIsTemporarilyHidden(false);
    }, 2000);
  };

  useEffect(() => {
    getInitialExtensionState(); // this will be Automati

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
            ui: "saveVideo",
            state: {
              // events: request.data,
            },
          });
          break;
        case "toaster":
          toast[request.type](request.message);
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

        case "onActivateTab":
          getInitialExtensionState();
          break;

        case "extensionState":
          if (
            request.state === "currentTab" ||
            request.state === "fullScreen"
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
        case "SHOW_TOAST":
          toast["error"]("You do not have permission for mic");
          break;
        case "temporarilyHideUI":
          temporarilyHideUI();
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

  const getInitialExtensionState = async () => {
    const initialExtensionState: any = await _getInitialExtensionState();
    if (
      initialExtensionState === "currentTab" ||
      initialExtensionState === "fullScreen"
    ) {
      setUiState({
        ui: "recordingStarted",
        state: {},
      });
    }
  };

  return { uiState, reset, isTemporarilyHidden, temporarilyHideUI };
};

export default useInjectedUI;
