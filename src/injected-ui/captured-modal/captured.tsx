// File That actually works for capture modal
import { Modal } from "../../components";
import CapturedVideo from "./video.captured-ui";
import InstantReplay from "./replay.captured-ui";

import CapturedScreenshot from "./screenshot.captured-ui";
import useCaptured from "../../hooks/use-captured";

function CapturedModal(props) {
  console.log('CapturedModal: ', CapturedModal);
  const {
    captureType,
    captured,
    discardCapture,
    handleSubmit,
    isSubmitting,
    handleCopy,
    handleDownload,
    onEditImage,
  } = useCaptured();

  const closeHandler = async () => {
    discardCapture();
    props.reset();
  };

  const onSubmit = async () => {
    const res: any = await handleSubmit();
    if (res) {
      props.reset();
    }
  };

  return (
    <div className='crosscheck-modal' style={{ position: "relative" }}>
      <Modal
        isModalOpen={true}
        handleClose={closeHandler}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
        handleDownload={handleDownload}
        allowCopy={captureType === "Screenshot"}
        handleCopy={handleCopy}
        allowComments
      >
        {captureType === "Recording" && captured?.source && (
          <CapturedVideo videoUrl={captured?.source} />
        )}

        {captureType === "Screenshot" && captured?.source && (
          <CapturedScreenshot
            source={captured?.source}
            onEditImage={onEditImage}
          />
        )}

        {captureType === "Instant Replay" && captured?.source && (
          <InstantReplay events={captured?.source} />
        )}
      </Modal>
    </div>
  );
}

export default CapturedModal;
