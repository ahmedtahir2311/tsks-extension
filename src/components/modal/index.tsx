import style from './modal.module.scss';
import NewCrossIcon from '../../assets/icons/new-cross-icon';
import DownloadIcon from '../../assets/icons/download-icon';

import { Comments, CustomButton } from '../../components';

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
  onCommentSubmit = () => {},
  allowDownload = true,
}) => {
  if (!isModalOpen) return null;
  return (
    <div className={style.modal}>
      <div
        className={`${style.modalContent} ${
          allowComments && style.modalContent2
        }`}
      >
        <div className={style.crossIcon} onClick={handleClose}>
          <NewCrossIcon />
        </div>
        <div
          style={{
            width: '100%',
            marginBottom: '20px',
            height: '80vh',
            display: 'flex',
            alignItems: 'flex-start',
          }}
        >
          <div className={style.children}> {children}</div>

          {allowComments && (
            <div className={style.comments}>
              <Comments
                handleDownload={handleDownload}
                allowCopy={allowCopy}
                isSubmitting={isSubmitting}
                handleCopy={handleCopy}
                handleCreate={handleCreate}
              />
            </div>
          )}
        </div>

        {!allowComments && (
          <div className={style.modalFooter}>
            {allowDownload && (
              <div className={style.downloadButton} onClick={handleDownload}>
                <DownloadIcon />
              </div>
            )}

            {allowCopy && (
              <CustomButton
                text="Copy Image"
                handleClick={handleCopy}
                btnClass={style.btnClass}
              />
            )}

            <CustomButton
              text={'Create'}
              handleClick={handleCreate}
              disabled={isSubmitting}
              isLoading={isSubmitting}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
