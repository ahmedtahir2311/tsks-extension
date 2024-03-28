import style from './modal.module.scss';
import { ModalActionEnum } from '../../enums/ModalActionEnum.enum';
import NewCrossIcon from '../../assets/icons/new-cross-icon';

const Index = ({
  isModalOpen,
  handleClose,
  children,
  className,
  type,
  userInformation,
}) => {
  return (
    <div
      id="popup-modal"
      style={{ display: isModalOpen ? 'block' : 'none' }}
      className={`${style.modal}`}
      onClick={() => {}}
    >
      <div className={style.innerContainer}>
        <div className={`${style.myElement} ${className}`}>
          <div className={style.myInnerDiv}>
            <div className={style.new_cross_icon} onClick={handleClose}>
              <NewCrossIcon />
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
