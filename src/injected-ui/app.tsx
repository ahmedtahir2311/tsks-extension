import React, { useEffect, useState } from "react";
import { Modal } from "../components";
import GeneralInfo from "./general-info";
import ViewInfo from "./view-info";
import DevtoolsInfo from "./devtools-info";
import { checkMicrophonePermission } from "../utils/helper";
import { getAllDataFromModal, showModalByType } from "../common";
import style from "./app.module.scss";
import { ModeEnum } from "../enums/ModeEnums.enum";
import { ModalActionEnum } from "../enums/ModalActionEnum.enum";
import SubmitCheck from "../components/submit-check";
import { GeneralInfoType } from "../types/general-info";
import StopRecording from "../components/stop-recording-container";
import { storeDataChromeStorage } from "../utils/access-token-util";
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
  const [generalLoading, setGeneralLoading] = useState(false);
  const [audioPermission, setAudioPermission] = useState<boolean>(false);
  const [generalInfo, setGeneralInfo] = useState<GeneralInfoType>();
  const [editedImage, setEditedImage] = useState<string>('');
  const [trimValues, setTrimValues] = useState<number[]>();
  const [checking, setChecking] = useState<boolean>(() => {
    const storedChecking = localStorage.getItem('checking');
    return storedChecking ? JSON.parse(storedChecking) : false;
  });
  useEffect(() => {
    const getMicrophonePermission = async () => {
      const permission = await checkMicrophonePermission();
      setAudioPermission(permission);
    };
    getMicrophonePermission();
  }, []);

  useEffect(() => {
    const handleRecordingStateChange = (request) => {
      if (request?.action === 'recordingStarted') {
        setChecking(true);
        localStorage.setItem('checking', JSON.stringify(true));
      } else if (request?.action === 'saveVideo') {
        setChecking(false);
        showModalByType('screenRecording');
        localStorage.setItem('checking', JSON.stringify(false));
        setIsModalOpen((pre) => ({
          isOpen: true,
          type: 'screenRecording',
          data: request?.data,
          preview: request?.preview,
        }));
      }
    };

    const handleMessage = (request) => {
      switch (request?.action) {
        case 'captureScreenShot':
          setIsModalOpen({
            isOpen: true,
            type: request.action,
            data: request.data.captureUrl,
            preview: request.data.captureUrl,
            extensionData: request?.extensionSetting,
          });
          break;
        case 'recordingStarted':
          handleRecordingStateChange(request);
          break;
        case 'saveVideo':
          handleRecordingStateChange(request);

          break;
        default:
          break;
      }
    };

    chrome.runtime?.onMessage?.addListener((request, sender, sendResponse) => {
      handleMessage(request);
    });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setGeneralLoading(true);
        const data = await getAllDataFromModal();
        console.log("dataaaa", data)
        setGeneralInfo(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setGeneralLoading(false);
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
  const handleStopRecording = () => {
    showModalByType('stopScreenRecording');
    setChecking(false);
    localStorage.setItem('checking', JSON.stringify(false));
  };
  const closeModal = () => setIsModalOpen({ isOpen: false, type: '' });

  return (
    <div className="crosscheck-root" style={{ position: "relative" }}>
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
      {checking && (
        <StopRecording
          handleStopRecording={handleStopRecording}
          isRecording={checking}
          setAudioPermission={setAudioPermission}
          audioPermission={audioPermission}
        />
      )}
      {isModalOpen.isOpen && (
        <Modal
          className={style.modalStyle}
          isModalOpen={isModalOpen.isOpen}
          handleClose={() => setIsModalOpen({ isOpen: false, type: '' })}
          type={isModalOpen.type}
          userInformation={generalInfo?.personalData}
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
          <GeneralInfo generalInfo={generalInfo} />
          <DevtoolsInfo
            onClose={closeModal}
            extensionData={isModalOpen?.extensionData}
            trimValues={trimValues}
            setTrim={setTrimValues}
            editedImage={editedImage}
            type={isModalOpen.type}
            viewInfo={{ data: isModalOpen.data, preview: isModalOpen.preview }}
            generalInfo={generalInfo}
          />
        </Modal>
      )}
    </div>
  );
}

export default InjectedApp;
