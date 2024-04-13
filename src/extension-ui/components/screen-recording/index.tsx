import { showModalByType } from '../../../common';

import { ModalActionEnum } from '../../../enums/ModalActionEnum.enum';
import ScreenRecordingIcon from '../../../assets/icons/screen-recording.svg';

import style from './screen-recording.module.scss';
import MicOffIcon from '../../../assets/icons/mic-off-icon';

const Index = () => {
  return (
    <div className={style.dottedLine}>
      <div className={style.titleContainer}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <img src={ScreenRecordingIcon} />
          <p>Screen Recording</p>
        </div>

        <button
          onClick={() => {
            // chrome.tabs.create({
            //   url: chrome.runtime.getURL('permissions.html'),
            // });
            showModalByType(ModalActionEnum.START_FULL_SCREEN_RECORDING);
          }}
        >
          <MicOffIcon />
        </button>
      </div>
      <div className={style.buttonsGroup}>
        <button
          className={style.button}
          onClick={() =>
            showModalByType(ModalActionEnum.START_SCREEN_RECORDING)
          }
        >
          Current Tab
        </button>
        <button
          className={style.button}
          style={{
            borderLeft: '1px solid #2A2C33',
          }}
          onClick={() =>
            showModalByType(ModalActionEnum.START_FULL_SCREEN_RECORDING)
          }
        >
          Full Screen
        </button>
      </div>
    </div>
  );
};

export default Index;
