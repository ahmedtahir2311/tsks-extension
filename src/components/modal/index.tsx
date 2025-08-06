import NewCrossIcon from "../../assets/icons/new-cross-icon";
import DownloadIcon from "../../assets/icons/download-icon";

import { Comments, CustomButton } from "../../components";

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
    <div className={"crosscheck-modal "}>
      <div className={`modal-content ${allowComments && "modal-content2"}`}>
        <div className={"cross-icon"} onClick={handleClose}>
          <NewCrossIcon />
        </div>
        <div className={"modal-content-wrapper"}>
          <div className={"crosscheck-children"}> {children}</div>

          {allowComments && (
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
          )}
        </div>

        {/* never true */}
        {/* {!allowComments && (
          <div className={"crosscheck-footer-modal"}>
            {allowDownload && (
              <div className={"download-button"} onClick={handleDownload}>
                <DownloadIcon />
              </div>
            )}

            {allowCopy && (
              <CustomButton
                text="Copy Image"
                handleClick={handleCopy}
                btnClass={"btn-class"}
              />
            )}

            <CustomButton
              text={"Create"}
              handleClick={handleCreate}
              disabled={isSubmitting}
              isLoading={isSubmitting}
            />
          </div>
        )} */}
      </div>
    </div>
  );
};

export default Modal;
