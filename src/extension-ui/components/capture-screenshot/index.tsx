import CaptureScreenshot from '../../../assets/icons/capture-screenshot.svg';
import { showModalByType } from '../../../common';

import style from './capture-screenshot.module.scss';
import { ModalActionEnum } from '../../../enums/ModalActionEnum.enum';

const Index = () => {
  return (
    <div className={style.dottedLine}>
      <div className={style.titleContainer}>
        <img src={CaptureScreenshot} />
        <p>Capture Screenshot</p>
      </div>
      <div className={style.buttonsGroup}>
        <button
          className={style.button}
          onClick={() => {
            showModalByType(ModalActionEnum.CAPTURE_FULL_PAGE_SCREENSHOT);
          }}
        >
          Selected Area
        </button>
        <button
          className={style.button}
          style={{
            borderRight: '1px solid #2A2C33',
            borderLeft: '1px solid #2A2C33',
          }}
          onClick={() => {
            showModalByType(ModalActionEnum.CAPTURE_SCREENSHOT);
          }}
        >
          Visible Area
        </button>
        <button
          className={style.button}
          onClick={() => {
            showModalByType(ModalActionEnum.CAPTURE_FULL_PAGE_SCREENSHOT);
          }}
        >
          Full Page
        </button>
      </div>
    </div>
  );
};

export default Index;
