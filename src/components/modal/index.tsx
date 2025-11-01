import NewCrossIcon from '../../assets/icons/new-cross-icon';

const Modal = ({ isModalOpen, handleClose, children }) => {
  if (!isModalOpen) return null;

  return (
    <div className={'crosscheck-modal'}>
      <div className={`modal-content  "modal-content2`}>
        <div className={'cross-icon'} onClick={handleClose}>
          <NewCrossIcon />
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
