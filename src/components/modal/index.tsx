import NewCrossIcon from "../../assets/icons/new-cross-icon";
import DownloadIcon from "../../assets/icons/download-icon";

import { Comments, CustomButton } from "../../components";
import { ReactComponent as Spinner } from "../../assets/videos/rolling.svg";
import { Download } from "lucide-react";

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
}) => {
  if (!isModalOpen) return null;
  return (
    // <div className={false ? "crosscheck-modal-loading" : "crosscheck-modal"}>
    <div
      className={
        isSubmitting ? " crosscheck-modal-loading" : "crosscheck-modal"
      }
    >
      {isSubmitting ? (
        <>
          <Spinner />
          <div className="minimize">_</div>
        </>
      ) : (
        <div className={`modal-content  "modal-content2`}>
          <div className={"cross-icon"} onClick={handleClose}>
            <NewCrossIcon />
          </div>
          <div className={"modal-content-wrapper"}>
            <div className={"crosscheck-children"}>
              {" "}
              <div className={"downloadButton"} onClick={handleDownload}>
                <Download size={20} absoluteStrokeWidth={true} strokeWidth={1} />
              </div>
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
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Modal;
