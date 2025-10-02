import NewCrossIcon from "../../assets/icons/new-cross-icon";

import { Comments, CustomButton } from "../../components";
import { ReactComponent as Spinner } from "../../assets/videos/circle-fade.svg";
import { Download } from "lucide-react";
import { useState } from "react";

const Modal = ({
  isModalOpen,
  handleClose,
  children,
  handleCreate,
  isSubmitting,
  handleDownload,
  allowCopy,
  handleCopy,
  allowComments = false,
  allowDownload = true,
  deviceInfo,
  playingVideoRef = null,
  isDownloading,
}) => {
  const [hideSpinner, setHideSpinner] = useState(false);
  if (!isModalOpen) return null;
  if (hideSpinner) return null;
  return (
    <div
      className={
        isSubmitting ? " crosscheck-modal-loading" : "crosscheck-modal"
      }
    >
      {isSubmitting ? (
        <>
          <Spinner />
          <div className="minimize" onClick={() => setHideSpinner(true)}>
            _
          </div>
        </>
      ) : (
        <div className={`modal-content  "modal-content2`}>
          <div className={"cross-icon"} onClick={handleClose}>
            <NewCrossIcon />
          </div>
          <div className={"modal-content-wrapper"}>
            <div className={"crosscheck-children"}>
              {!allowDownload ? null : isDownloading ? (
                <div className={"downloadButton"}>
                  <Spinner />
                </div>
              ) : (
                <div className={"downloadButton"} onClick={handleDownload}>
                  <Download
                    size={20}
                    absoluteStrokeWidth={true}
                    strokeWidth={1}
                  />
                </div>
              )}
              {children}
            </div>

            <div className={"crosscheck-comments"}>
              <Comments
                handleDownload={handleDownload}
                allowCopy={allowCopy}
                isSubmitting={isSubmitting}
                handleCopy={handleCopy}
                handleCreate={handleCreate}
                deviceInfo={deviceInfo}
                playingVideoRef={playingVideoRef}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Modal;
