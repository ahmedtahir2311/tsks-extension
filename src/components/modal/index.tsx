import style from "./modal.module.scss";
import { Panel, PanelGroup } from "react-resizable-panels";
import { ModalActionEnum } from "../../enums/ModalActionEnum.enum";
import NewCrossIcon from "../../assets/icons/new-cross-icon";

const Index = ({ isModalOpen, handleClose, children, className, type }) => {
  return (
    <div
      id="popup-modal"
      style={{ display: isModalOpen ? 'block' : 'none' }}
      className={`${style.modal}`}
      onClick={() => { }}
    >
      <div className={style.innerContainer}>
        <div className={`${style.myElement} ${className}`}>
          <div className={style.myInnerDiv}>
            <PanelGroup
              direction="horizontal"
              id="group"
              style={{
                gap: '10px',
              }}
            >
              <div
                className={style.new_cross_icon}
                onClick={handleClose}
              >
                <NewCrossIcon />
              </div>
              <Panel id="left-panel" defaultSize={65}>
                {children[0]}{' '}
              </Panel>
            </PanelGroup>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
