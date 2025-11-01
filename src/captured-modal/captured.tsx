import { useRef } from 'react';
import { Download } from 'lucide-react';

import CapturedVideo from './video.captured-ui';
import InstantReplay from './replay.captured-ui';
import CapturedScreenshot from './screenshot.captured-ui';

import { Comments } from '../components';

import useCaptured from '../hooks/use-captured';
import { ReactComponent as Spinner } from '../assets/videos/rolling.svg';

import '../assets/captured-modal.css';
import '../assets/extension-main.css';
import '../assets/image-editor.css';

function CapturedModal(props) {
  const {
    captureType,
    captured,
    handleSubmit,
    isSubmitting,
    handleCopy,
    handleDownload,
    isDownloading,
  } = useCaptured();
  const playingVideoRef = useRef(null);

  const onSubmit = async () => {
    const res: any = await handleSubmit();
    if (res) {
      props.reset();
    }
  };

  const allowDownload =
    captureType === 'Recording' || captureType === 'Screenshot';

  return (
    <div className="crosscheck-ui">
      <div
        className="modal-content-wrapper"
        style={{
          display: 'flex',
          justifyContent: 'space-around',
        }}
      >
        <div className="crosscheck-children">
          {!allowDownload ? null : isDownloading ? (
            <div className={'downloadButton'}>
              <Spinner />
            </div>
          ) : (
            <div className={'downloadButton'} onClick={handleDownload}>
              <Download size={20} absoluteStrokeWidth={true} strokeWidth={1} />
            </div>
          )}
          {!captured?.source ? (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%',
                background: 'transparent',
              }}
            >
              <Spinner
                style={{
                  background: 'transparent',
                  height: '200px',
                }}
              />
            </div>
          ) : captureType === 'Recording' ? (
            <CapturedVideo
              videoUrl={captured?.source}
              playingVideoRef={playingVideoRef}
            />
          ) : captureType === 'Screenshot' ? (
            <CapturedScreenshot source={captured?.source} />
          ) : captureType === 'Instant Replay' ? (
            <InstantReplay
              events={captured?.source}
              playingVideoRef={playingVideoRef}
            />
          ) : null}
        </div>

        <div className={'crosscheck-comments'}>
          <Comments
            handleDownload={handleDownload}
            allowCopy={captureType === 'Screenshot'}
            isSubmitting={isSubmitting}
            handleCopy={handleCopy}
            handleCreate={onSubmit}
            deviceInfo={captured?.deviceInfo}
            playingVideoRef={playingVideoRef}
          />
        </div>
      </div>
    </div>
  );
}

export default CapturedModal;
