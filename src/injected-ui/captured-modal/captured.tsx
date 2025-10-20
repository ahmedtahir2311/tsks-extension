// File That actually works for capture modal
import { Modal } from "../../components";
import CapturedVideo from "./video.captured-ui";
import InstantReplay from "./replay.captured-ui";

import CapturedScreenshot from "./screenshot.captured-ui";
import useCaptured from "../../hooks/use-captured";
import { ReactComponent as Spinner } from "../../assets/videos/rolling.svg";
import { useRef } from "react";

function CapturedModal(props) {
  const {
    captureType,
    captured,
    discardCapture,
    handleSubmit,
    isSubmitting,
    handleCopy,
    handleDownload,
    onEditImage,
    isDownloading
  } = useCaptured();
  const playingVideoRef = useRef(null);

  // Debug logging
  console.log("🎬 [CapturedModal] Rendered with:", {
    captureType,
    captured,
    hasSource: !!captured?.source,
    sourceType: typeof captured?.source,
    sourceLength: captured?.source?.length
  });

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
    <div className={"crosscheck-modal"} style={{ position: "relative" }}>
      <Modal
        isModalOpen={true}
        handleClose={closeHandler}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
        handleDownload={handleDownload}
        allowCopy={captureType === "Screenshot"}
        handleCopy={handleCopy}
        allowComments
        deviceInfo={captured?.deviceInfo}
        playingVideoRef={playingVideoRef}
        isDownloading={isDownloading}
        allowDownload={captureType === "Recording" || captureType === "Screenshot"}
      >
        {!captured?.source ? (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              background: "transparent",
            }}
          >
            <Spinner
              style={{
                background: "transparent",
                height: "200px",
              }}
            />
          </div>
        ) : captureType === "Recording" ? (
          <CapturedVideo videoUrl={captured?.source} playingVideoRef={playingVideoRef} />
        ) : captureType === "Screenshot" ? (
          <CapturedScreenshot source={captured?.source} />
        ) : captureType === "Instant Replay" ? (
          <InstantReplay events={captured?.source} playingVideoRef={playingVideoRef} />
        ) : null}
      </Modal>
    </div>
  );
}

export default CapturedModal;
