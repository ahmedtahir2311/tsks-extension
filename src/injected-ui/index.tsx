import { useMemo, useState } from "react";
import { ToastContainer } from "react-toastify";

import ScreenRecording from "./screen-recording/screen-recording";
import ScreenshotSelection from "./screenshot-selection";
import CountDownTimer from "./delay-timer/screen-timer";
import InstantReplay from "./instant-replay/instant-replay";
import CapturedModal from "./captured-modal/captured";

import useInjectedUI from "./hooks/use-injected-ui";

import InjectedStyles from "./styles";
import ScreenShot from "../assets/icons/always-visible-ui/screen-shot";
import LogoSmall from "../assets/icons/always-visible-ui/logo-small";
import ScreenRecordingIcon from "../assets/icons/always-visible-ui/screen-recording";
import InstantReplayIcon from "../assets/icons/always-visible-ui/instant-replay";

export default function App() {
  const { uiState, reset } = useInjectedUI();

  const PageUI = useMemo(() => CONTENT_SCRIPT_UI[uiState.ui], [uiState.ui]);
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <InjectedStyles />
      <div className={"crosscheck-ui rr-block"}>
        <div
          className={`always-visible-ui ${
            expanded ? "always-visible-ui-expanded" : ""
          }`}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
        >
          {!expanded ? (
            <LogoSmall />
          ) : (
            <div className="ui-expanded-logo">
              <ScreenShot />
              <p>Capture Screenshot</p>
            </div>
          )}
          {expanded && (
            <>
              <div className="ui-expanded-1">
                <ScreenRecordingIcon />
              </div>
              <div className="ui-expanded-2">
                <InstantReplayIcon />
              </div>
            </>
          )}
        </div>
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
  startRecordingTimer: CountDownTimer,
  default: () => <></>,
};
