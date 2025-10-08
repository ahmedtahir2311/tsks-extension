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
import useRecordingToolbar from "../hooks/use-recording-toolbar";

// import store from "../store/store";
import { reduxStore } from "../utils/redux-store.util";
import localstorage from "../utils/localstorage";
import { updateExtension } from "../api/v1/api-services";
import Tooltip from "../components/tooltip";

export default function App() {
  const { uiState, reset } = useInjectedUI();
  const { isFloatingToolbar, handleToggleFloatingToolbar } =
    useRecordingToolbar();
  const PageUI = useMemo(() => CONTENT_SCRIPT_UI[uiState.ui], [uiState.ui]);
  const [expanded, setExpanded] = useState(false);
  const [settings, setSettings] = useState(null);
  const [state, setState] = useState("not-available");
  const [isShow, setIsShow] = useState(false);

  // useEffect(() => {
  //   (async () => {
  //     const settings: any = await localstorage.get("settings");

  //     setSettings(settings);
  //     const { floatingIconVisible } = settings || {};

  //     // setIsHidden(!floatingIconVisible);
  //     handleToggleFloatingToolbar();
  //   })();
  // }, [isFloatingToolbar]);

  useEffect(() => {
    // 1. get initial value
    chrome.storage.local.get("settings", (data) => {
      if (data.settings) {
        setSettings(data.settings); // Also set the full settings object
        setIsShow(data.settings.floatingIconVisible);
      }
    });

    // 2. subscribe for later changes
    const handleChange = (
      changes: { [key: string]: chrome.storage.StorageChange },
      area: string
    ) => {
      console.log("changes", changes);
      console.log("area", area);
      console.log("changes.settings.newValue", changes.settings.newValue);
      if (area === "local" && changes.settings?.newValue) {
        setSettings(changes.settings.newValue); // Update full settings object
        setIsShow(changes.settings.newValue.floatingIconVisible);
      }
    };

    chrome.storage.onChanged.addListener(handleChange);
    return () => chrome.storage.onChanged.removeListener(handleChange);
  }, []);

  const updateExtensionData = async (body) => {
    try {
      // console.log("body", body);
      // const res = await updateExtension({ ...body });
      // console.log("res", res);
      // if (res?.status === 200) {
      //   // Update localStorage to keep it in sync with server
      //   console.log("body", body);
      await localstorage.set("settings", body);
      // }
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
  }, []);

  useEffect(() => {
    const getInstantReplayState = async () => {
      const activeTabUrl: string = window.location.origin;

      let newState = "not-available";
      if (!settings?.instantReplay) {
        newState = "disabled";
      } else if (
        settings?.alwaysEnableUrls
          .map((url) => activeTabUrl.startsWith(url))
          .includes(true)
      ) {
        newState = "available";
      }
      setState(newState);
    };

    getInstantReplayState();
  }, [settings?.alwaysEnableUrls, settings?.instantReplay]);

  // Determine if we should hide the UI during recording activities
  const shouldHideUI = uiState.ui !== "default";

  return (
    <>
      <InjectedStyles />
      <div className={"crosscheck-ui rr-block"}>
        {isShow && (
          <>
            {!expanded && (
              <div
                style={{
                  height: "64px",
                  width: "64px",
                  borderRadius: "50%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  cursor: "pointer",
                  position: "fixed",
                  backgroundColor: "white",
                  boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
                  zIndex: 999999,
                  left: "20px",
                  bottom: "20px",
                }}
                onMouseEnter={() => setExpanded(true)}
              >
                <LogoSmall />
              </div>
            )}
            {expanded && (
              <div
                className={`always-visible-ui ${
                  expanded ? "always-visible-ui-expanded" : ""
                } ${shouldHideUI ? "always-visible-ui-hidden" : ""}`}
                ref={alwaysVisibleUIRef}
                onMouseLeave={() => setExpanded(false)}
              >
                <div
                  className="ui-expanded-1"
                  onClick={() => {
                    startSelection({ delay: 0 });
                  }}
                >
                  <Tooltip
                    text={"Capture Screenshot"}
                    style={{
                      bottom: 0,
                      left: 110,
                    }}
                  >
                    <ScreenShot />
                    <p>Capture Screenshot</p>
                  </Tooltip>
                </div>

                <div className="ui-expanded-cross">
                  <Tooltip
                    text={"Close"}
                    style={{
                      bottom: 3,
                      left: 80,
                    }}
                  >
                    <X
                      onClick={async () => {
                        // Update server first to keep sync
                        await updateExtensionData({
                          ...settings,
                          floatingIconVisible: false,
                        });

                        // localstorage.set("settings", {
                        //   ...settings,
                        //   floatingIconVisible: false,
                        // });
                        setIsShow(false);
                      }}
                      size={32}
                    />
                  </Tooltip>
                </div>

                <>
                  <div
                    className="ui-expanded-1"
                    onClick={() => {
                      startScreenRecording({
                        enableAudio: false,
                        showCam: false,
                      });
                      // setIsHidden(true);
                    }}
                  >
                    <Tooltip
                      text={"Screen Recording"}
                      style={{
                        bottom: 0,
                        left: 110,
                      }}
                    >
                      <ScreenRecordingIcon />
                      <p>Screen Recording</p>
                    </Tooltip>
                  </div>
                  {state === "available" && (
                    <div
                      className="ui-expanded-1"
                      onClick={() => {
                        if (state === "available") {
                          showInstantReplay();
                          // setIsHidden(true);
                        }
                      }}
                    >
                      <Tooltip
                        text={"Instant Replay"}
                        style={{
                          bottom: 0,
                          left: 110,
                        }}
                      >
                        <InstantReplayIcon />
                        <p>Instant Replay</p>
                      </Tooltip>
                    </div>
                  )}
                </>
              </div>
            )}
          </>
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
