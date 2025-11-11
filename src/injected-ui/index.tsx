import { useEffect, useMemo, useState } from 'react';
import { ToastContainer } from 'react-toastify';

import ScreenRecording from './screen-recording/screen-recording';
import ScreenshotSelection from './screenshot-selection';
import CountDownTimer from '../components/countdown';

import useInjectedUI from './hooks/use-injected-ui';

import InjectedStyles from './styles';
import ScreenShot from '../assets/icons/always-visible-ui/screen-shot';
import LogoSmall from '../assets/icons/always-visible-ui/logo-small';
import ScreenRecordingIcon from '../assets/icons/always-visible-ui/screen-recording';
import InstantReplayIcon from '../assets/icons/always-visible-ui/instant-replay';
import { X } from 'lucide-react';
import {
  startScreenRecording,
  startSelection,
  showInstantReplay,
} from '../common';

import localstorage from '../utils/localstorage';
import Modal from '../components/modal';

export default function App() {
  const { uiState, reset, isTemporarilyHidden } = useInjectedUI();

  const PageUI = useMemo(() => CONTENT_SCRIPT_UI[uiState.ui], [uiState.ui]);
  const [expanded, setExpanded] = useState(false);
  const [settings, setSettings] = useState(null);
  const [state, setState] = useState('not-available');
  const [isShow, setIsShow] = useState(false);

  useEffect(() => {
    // 1. get initial value
    chrome.storage.local.get('settings', (data) => {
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
      if (area === 'local' && changes.settings?.newValue) {
        setSettings(changes.settings.newValue); // Update full settings object
        setIsShow(changes.settings.newValue.floatingIconVisible);
      }
    };

    chrome.storage.onChanged.addListener(handleChange);
    return () => chrome.storage.onChanged.removeListener(handleChange);
  }, []);

  const updateExtensionData = async (body) => {
    try {
      await localstorage.set('settings', body);
      // }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const handleClick = () => {
      setExpanded(false);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  useEffect(() => {
    const getInstantReplayState = async () => {
      const activeTabUrl: string = window.location.origin;

      let newState = 'not-available';
      if (!settings?.instantReplay) {
        newState = 'disabled';
      } else if (
        settings?.alwaysEnableUrls
          .map((url) => activeTabUrl.startsWith(url))
          .includes(true)
      ) {
        newState = 'available';
      }
      setState(newState);
    };

    getInstantReplayState();
  }, [settings?.alwaysEnableUrls, settings?.instantReplay]);

  // Determine if we should hide the UI during recording activities
  const shouldHideUI = uiState.ui !== 'default' || isTemporarilyHidden;

  return (
    <>
      <InjectedStyles />
      <div className={'crosscheck-ui rr-block'}>
        {isShow && !shouldHideUI && (
          <>
            {!expanded && (
              <div
                style={{
                  height: '64px',
                  width: '64px',
                  borderRadius: '50%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                  position: 'fixed',
                  backgroundColor: 'white',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)',
                  zIndex: 999999,
                  left: '20px',
                  bottom: '20px',
                }}
                onMouseEnter={() => setExpanded(true)}
              >
                <LogoSmall />
              </div>
            )}
            {expanded && (
              <div
                className={`always-visible-ui ${
                  expanded ? 'always-visible-ui-expanded' : ''
                } ${shouldHideUI ? 'always-visible-ui-hidden' : ''}`}
                onMouseLeave={() => setExpanded(false)}
              >
                {state === 'available' && (
                  <div
                    className="ui-expanded-1"
                    style={{
                      bottom: '150px',
                    }}
                    onClick={() => {
                      if (state === 'available') {
                        showInstantReplay();
                      }
                    }}
                  >
                    <InstantReplayIcon />
                    <p>Instant Replay</p>
                  </div>
                )}
                <div className="ui-expanded-cross">
                  <X
                    onClick={async () => {
                      await updateExtensionData({
                        ...settings,
                        floatingIconVisible: false,
                      });

                      setIsShow(false);
                    }}
                    size={32}
                  />
                </div>

                <div
                  className="ui-expanded-1"
                  style={{
                    bottom: '75px',
                  }}
                  onClick={() => {
                    startScreenRecording({
                      enableAudio: false,
                      showCam: false,
                    });
                  }}
                >
                  <ScreenRecordingIcon />
                  <p>Screen Recording</p>
                </div>
                <div
                  className="ui-expanded-1"
                  style={{
                    bottom: '0px',
                  }}
                  onClick={() => {
                    startSelection({ delay: 0 });
                  }}
                >
                  <ScreenShot />
                  <p>Capture Screenshot</p>
                </div>
              </div>
            )}
          </>
        )}
        <PageUI {...uiState.state} reset={reset} settings={settings} />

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

const extensionId = chrome.runtime.id;
const capturedModalIframeSrc = `chrome-extension://${extensionId}/captured.html`;

const CapturedModal = () => {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const closeHandler = () => {
    setIsModalOpen(false);
  };
  return (
    <div className={'crosscheck-ui'}>
      <Modal isModalOpen={isModalOpen} handleClose={closeHandler}>
        <iframe
          src={capturedModalIframeSrc}
          title="Captured Modal"
          style={{
            width: '100%',
            height: '80vh',
            border: 'none',
            borderRadius: '16px',
            display: 'block',
            overflow: 'hidden',
          }}
        />
      </Modal>
    </div>
  );
};

const CONTENT_SCRIPT_UI = {
  startSelection: ScreenshotSelection,
  recordingStarted: ScreenRecording,
  saveVideo: CapturedModal,
  startRecordingTimer: CountDownTimer,
  default: () => <></>,
};
