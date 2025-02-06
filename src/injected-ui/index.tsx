import { useMemo } from "react";
import { ToastContainer } from "react-toastify";

import ScreenRecording from "./screen-recording/screen-recording";
import ScreenshotSelection from "./screenshot-selection";
import DelayTimer from "./delay-timer/screen-timer";
import InstantReplay from "./instant-replay/instant-replay";
import CapturedModal from "./captured-modal/captured";

import useInjectedUI from "./hooks/use-injected-ui";

import InjectedStyles from "./styles";

export default function App() {
  const { uiState, reset } = useInjectedUI();
  console.log("uiState", uiState);

  const PageUI = useMemo(() => CONTENT_SCRIPT_UI[uiState.ui], [uiState.ui]);
  console.log("PageUI", PageUI);

  return (
    <>
      <InjectedStyles />
      <div className={"crosscheck-ui rr-block"}>
        <PageUI {...uiState.state} reset={reset} />

        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          className="toaster"
          style={{ zIndex: "2147483647 !important" }}
        />
      </div>
    </>
  );
}

const CONTENT_SCRIPT_UI = {
  startSelection: ScreenshotSelection,
  recordingStarted: ScreenRecording,
  showInstantReplayPlayer: InstantReplay,
  saveVideo: CapturedModal,
  startRecordingTimer: DelayTimer,
  default: () => <></>,
};
