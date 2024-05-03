import { useEffect, useState } from "react";
import ScreenRecording from "./screen-recording/screen-recording";
import ScreenshotUI from "./screenshot-modal/screenshot-modal";
import VideoUI from "./video-modal/video-modal";
import ScreenshotSelection from "./screenshot-selection";
import ScreenTimer from "./screen-timer/screen-timer";
import RecordingTimer from "./recording-timer/screen-timer";
import InstantReplay from "./instant-replay/instant-replay";

import style from "./app.scss?inline";
import style2 from "../assets/extension-main.css?inline";
import style3 from "tui-image-editor/dist/tui-image-editor.css?inline";
import style4 from "../assets/image-editor.css?inline";
import style5 from "../assets/extension-main.css?inline";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css?inline";

export default function App() {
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
        // case "showInstantReplayPlayer":
        //   setUiState({
        //     ui: "showInstantReplayPlayer",
        //     state: {
        //       events: request.data,
        //     },
        //   });
        //   break;
        case "saveVideo":
          setUiState({
            ui: "saveVideo",
            state: {
              data: request?.data,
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

  return (
    <>
      {" "}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @font-face {
            font-family: 'Public Sans';
            src: url(https://fonts.googleapis.com/css2?family=Public+Sans:wght@100;200;300;400;500;600;700;800;900&display=swap));
        }
      `,
        }}
      />
      <style type="text/css">{style}</style>
      <style type="text/css">{style2}</style>
      <style type="text/css">{style3}</style>
      <style type="text/css">{style4}</style>
      <style type="text/css">{style5}</style>
      <div className={"crosscheck-ui"}>
        {uiState.ui === "startSelection" && (
          <ScreenshotSelection {...uiState.state} reset={reset} />
        )}
        {uiState.ui === "recordingStarted" && (
          <ScreenRecording {...uiState.state} reset={reset} />
        )}
        {uiState.ui === "captureScreenShot" && (
          <ScreenshotUI {...uiState.state} reset={reset} />
        )}
        {uiState.ui === "saveVideo" && (
          <VideoUI {...uiState.state} reset={reset} />
        )}
        {/* {uiState.ui === "showInstantReplayPlayer" && (
        <InstantReplay {...uiState.state} reset={reset} />
      )} */}
        {uiState.ui === "startScreenTimer" && (
          <ScreenTimer {...uiState.state} reset={reset} />
        )}
        {uiState.ui === "startRecordingTimer" && (
          <RecordingTimer reset={reset} />
        )}
        {uiState.ui === "default" && <></>}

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
          className={"toaster"}
        />
      </div>
    </>
  );
}
