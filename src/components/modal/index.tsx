import style from './modal.module.scss';
import NewCrossIcon from '../../assets/icons/new-cross-icon';
import DownloadIcon from '../../assets/icons/download-icon';

import { CustomButton } from '../../components';

const Modal = ({
  isModalOpen,
  handleClose,
  children,
  handleCreate,
  isSubmitting,
  handleDownload,
  allowCopy,
  handleCopy,
  allowDownload = true,
}) => {
  if (!isModalOpen) return null;
  return (
    <div className={style.modal}>
      <div className={style.modalContent}>
        <div className={style.crossIcon} onClick={handleClose}>
          <NewCrossIcon />
        </div>
        <div style={{ width: '100%', marginBottom: '20px', height: '80vh' }}>
          {children}
        </div>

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
      </div>
    </div>
  );
};

export default Modal;
