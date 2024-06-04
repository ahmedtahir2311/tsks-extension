import { Modal } from "../../components";
import CapturedVideo from "./video.captured";

import CapturedScreenshot from "./screenshot.captured";
import useCaptured from "../../hooks/use-captured";

function CapturedModal(props) {
  const {
    captureType,
    captured,
    discardCapture,
    handleSubmit,
    isSubmitting,
    onTrimUpdate,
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
    <div className="crosscheck-modal" style={{ position: "relative" }}>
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
          <CapturedVideo
            videoUrl={captured?.source}
            onTrimUpdate={onTrimUpdate}
          />
        )}

        {captureType === "Screenshot" && captured?.source && (
          <CapturedScreenshot
            source={captured?.source}
            onEditImage={onEditImage}
          />
        )}
      </Modal>
    </div>
  );
}

export default CapturedModal;
