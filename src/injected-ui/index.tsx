import { useEffect, useMemo, useRef, useState } from "react";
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
import { X } from "lucide-react";
import {
  startScreenRecording,
  startSelection,
  showInstantReplay,
} from "../common";

// import store from "../store/store";
import { reduxStore } from "../utils/redux-store.util";
import localstorage from "../utils/localstorage";
import { updateExtension } from "../api/v1/api-services";

export default function App() {
  const { uiState, reset } = useInjectedUI();

  const PageUI = useMemo(() => CONTENT_SCRIPT_UI[uiState.ui], [uiState.ui]);
  const [expanded, setExpanded] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [recording, setRecording] = useState(null);
  const [settings, setSettings] = useState(null);
  useEffect(() => {
    (async () => {
      const recording = await reduxStore.getStates("recording");
      const settings: any = await localstorage.get("settings");

      setSettings(settings);
      console.log("settings", settings);
      console.log("recording", recording);
      const { floatingIconVisible } = settings || {};

      setIsHidden(!floatingIconVisible);
    })();
  }, []);

  const updateExtensionData = async (body) => {
    try {
      const res = await updateExtension({ ...body });
    } catch (error) {
      console.error(error);
    }
  };

  const alwaysVisibleUIRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    //Click out then close the ui
    document.addEventListener("click", () => {
      setExpanded(false);
    });
    // and on hover of always-visible-ui, it should expand, use ref to get the element
    if (alwaysVisibleUIRef.current) {
      alwaysVisibleUIRef.current.addEventListener("mouseenter", () => {
        setExpanded(true);
      });
    }
  }, []);

  return (
    <>
      <InjectedStyles />
      <div className={"crosscheck-ui rr-block"}>
        {!isHidden && (
          <div
            className={`always-visible-ui ${
              expanded ? "always-visible-ui-expanded" : ""
            }`}
            ref={alwaysVisibleUIRef}
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(true);
              }}
            >
              {!expanded ? (
                <LogoSmall />
              ) : (
                <div
                  className="ui-expanded-logo"
                  onClick={() => {
                    startSelection({ delay: 0 });
                    setIsHidden(true);
                  }}
                >
                  <ScreenShot />
                  <p>Capture Screenshot</p>
                </div>
              )}
            </div>
            {expanded && (
              <div className="ui-expanded-cross">
                <X
                  onClick={async () => {
                    setIsHidden(true);
                    await updateExtensionData({
                      ...settings,
                      floatingIconVisible: false,
                    });
                  }}
                  size={32}
                />
              </div>
            )}
            {expanded && (
              <>
                <div
                  className="ui-expanded-1"
                  onClick={() => {
                    startScreenRecording({
                      enableAudio: false,
                      showCam: false,
                    });
                    setIsHidden(true);
                  }}
                >
                  <ScreenRecordingIcon />
                </div>
                <div
                  className="ui-expanded-2"
                  onClick={() => {
                    showInstantReplay();
                    setIsHidden(true);
                  }}
                >
                  <InstantReplayIcon />
                </div>
              </>
            )}
          </div>
        )}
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
