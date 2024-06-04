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
  } = useCaptured();

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = captured?.source;
    if (captureType === "Recording") {
      link.download = "downloaded_video.mp4";
    } else if (captureType === "Screenshot") {
      link.download = "downloaded_screenshot.png";
    }

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    if (captureType === "Screenshot") {
      if (!navigator.clipboard || !window.ClipboardItem) {
        return;
      }

      try {
        const response = await fetch(captured.source);
        const blob = await response.blob();
        await navigator.clipboard.write([
          new ClipboardItem({
            [blob.type]: blob,
          }),
        ]);
      } catch (error) {
        console.error("Failed to copy image:", error);
      }
    }
  };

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
          <CapturedScreenshot source={captured?.source} />
        )}
      </Modal>
    </div>
  );
}

export default CapturedModal;
