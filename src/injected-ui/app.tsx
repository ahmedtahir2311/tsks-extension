import React, { useEffect, useState } from 'react';
import { Modal } from '../components';
import ViewInfo from './view-info';
import { getAllDataFromModal, showModalByType } from '../common';
import style from './app.module.scss';
import { ModeEnum } from '../enums/ModeEnums.enum';
import { ModalActionEnum } from '../enums/ModalActionEnum.enum';
import SubmitCheck from '../components/submit-check';
import { GeneralInfoType } from '../types/general-info';

interface ModalState {
  isOpen: boolean;
  type: ModalActionEnum | string;
  data?: any; // Optional property for data
  preview?: string;
  extensionData?: {};
}

function InjectedApp() {
  const [isModalOpen, setIsModalOpen] = useState<ModalState>({
    isOpen: Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI),
    type: Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI)
      ? ModalActionEnum.SCREEN_RECORDING
      : '',
  });
  const [generalInfo, setGeneralInfo] = useState<GeneralInfoType>();
  const [editedImage, setEditedImage] = useState<string>('');
  const [trimValues, setTrimValues] = useState<number[]>();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllDataFromModal();
        setGeneralInfo(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const handleSelect = ({ target: { value } }) => {
    if (import.meta.env.MODE === ModeEnum.INJECTED_UI) {
      setIsModalOpen({
        isOpen: true,
        type: value,
      });
    }
  };

  const handleImageChange = (val: string) => setEditedImage(val);
  const handleTrimChange = (vals: number[]) => setTrimValues(vals);
  const closeModal = () => setIsModalOpen({ isOpen: false, type: '' });

  return (
    <div className="crosscheck-root" style={{ position: 'relative' }}>
      {Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI) && (
        <div>
          <p>Enum Dropdown Example</p>
          <select onChange={handleSelect}>
            {Object.keys(ModalActionEnum).map((key) => (
              <option key={key} value={ModalActionEnum[key]}>
                {ModalActionEnum[key]}
              </option>
            ))}
          </select>
        </div>
      )}
      {isModalOpen.isOpen && (
        <Modal
          isModalOpen={isModalOpen.isOpen}
          handleClose={() => setIsModalOpen({ isOpen: false, type: '' })}
          type={isModalOpen.type}
        >
          <ViewInfo
            onTrim={handleTrimChange}
            onSaveImage={handleImageChange}
            type={isModalOpen.type}
            data={isModalOpen.data}
            customComponent={
              <div className={style.innerBtn}>
                <SubmitCheck
                  type={isModalOpen.type}
                  generalInfo={generalInfo}
                  viewInfo={{
                    data: isModalOpen.data,
                    preview: isModalOpen.preview,
                  }}
                  editedImage={editedImage}
                  trimValues={trimValues}
                  extensionData={isModalOpen?.extensionData}
                  onClose={closeModal}
                  setTrim={setTrimValues}
                />
              </div>
            }
          />
          <div>second</div>
          <div>third</div>
        </Modal>
      )}
    </div>
  );
}

export default InjectedApp;
