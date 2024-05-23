import { useMemo } from 'react';
import { ToastContainer } from 'react-toastify';

import ScreenRecording from './screen-recording/screen-recording';
import ScreenshotUI from './screenshot-modal/screenshot-modal';
import VideoUI from './video-modal/video-modal';
import ScreenshotSelection from './screenshot-selection';
import ScreenTimer from './screen-timer/screen-timer';
import RecordingTimer from './recording-timer/screen-timer';
import InstantReplay from './instant-replay/instant-replay';

import useInjectedUI from './hooks/use-injected-ui';

import InjectedStyles from './styles';

export default function App() {
  const { uiState, reset } = useInjectedUI();

  const PageUI = useMemo(() => CONTENT_SCRIPT_UI[uiState.ui], [uiState.ui]);

  return (
    <>
      <InjectedStyles />
      <div className={'crosscheck-ui rr-block'}>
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
          style={{ zIndex: '2147483647 !important' }}
        />
      </div>
    </>
  );
}

const CONTENT_SCRIPT_UI = {
  startSelection: ScreenshotSelection,
  recordingStarted: ScreenRecording,
  captureScreenShot: ScreenshotUI,
  showInstantReplayPlayer: InstantReplay,
  saveVideo: VideoUI,
  startScreenTimer: ScreenTimer,
  startRecordingTimer: RecordingTimer,
  default: () => <></>,
};
