import { useEffect, useMemo, useState } from "react";
import { Modal } from "../components";
import GeneralInfo from "./general-info";
import ViewInfo from "./view-info";
import DevtoolsInfo from "./devtools-info";

import { useInstantRecord } from "../hooks/useInstantRecord.hook";
import { useReactMediaRecorder } from "react-media-recorder-2";
import { checkMicrophonePermission } from "../utils/helper";
import { getAllDataFromModal, showModalByType } from "../common";

import style from "./app.module.scss"
import { ModeEnum } from "../enums/ModeEnums.enum";
import { VideoPlayerEnum } from "../enums/VideoPlayer.enum";
import { ModalActionEnum } from "../enums/ModalActionEnum.enum";

interface ModalState {
  isOpen: boolean;
  type: ModalActionEnum | string;
  data?: any; // Optional property for data
  preview?: string;
}

function InjectedApp() {
  const [isModalOpen, setIsModalOpen] = useState<ModalState>({
    isOpen: Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI) ? true : false,
    type: Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI) ? ModalActionEnum.CAPTURE_SCREENSHOT : "",
  });
  const [generalLoading, setGeneralLoading] = useState(false);
  const [audioPermission, setAudioPermission] = useState<boolean>(false);
  const [generalInfo, setGeneralInfo] = useState({
    deviceInfo: "",
    browserInfo: "",
    url: "",
    screenDimension: "",
    geoLocation: "",
  });
  const [editedImage, setEditedImage] = useState("")
  useEffect(() => {
    const getMicrophonePermission = async () => {
      const permission = await checkMicrophonePermission();
      setAudioPermission(permission);
    };
    getMicrophonePermission();
  }, []);

  const { startInstantReplayRecording, dataRef } = useInstantRecord();
  const { startRecording, mediaBlobUrl } = useReactMediaRecorder({
    video: true,
    screen: true,
    audio: audioPermission, // Set audio based on microphone permission
    onStop: async (blobUrl, blob) => {
      setIsModalOpen((pre) => ({ ...pre, data: { url: blobUrl, blob } }));
      await showModalByType("stopScreenRecording");
    },
  });

  useEffect(() => {
    chrome.runtime?.onMessage?.addListener(function (
      request,
      sender,
      sendResponse
    ) {
      if (request.action === "captureScreenShot") {
        //#todo request has a data property init ,you will be needing type to specify which type of modals should be opened
        setIsModalOpen({
          isOpen: true,
          type: request.action,
          data: request.data.captureUrl,
          preview: request.data.captureUrl,
        });
      } else if (request.action === "startScreenRecording") {
        startRecording();
      } else if (request.action === "stopScreenRecording") {
        setIsModalOpen((pre) => ({
          isOpen: true,
          type: "screenRecording",
          data: { tabs: request.data.tabIds, ...pre.data },
          preview: request.preview,
        }));
      } else if (request.action === "playInstantReplays") {
        setIsModalOpen({
          isOpen: true,
          type: request.action,
          data: request.data,
          preview: request.preview,
        });
      } else if (request.action === "startInstantRecording") {
        // this function is going to initialize the instant Replay Recording
        startInstantReplayRecording();
      }
    });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setGeneralLoading(true);
        const data = await getAllDataFromModal();
        console.log("general info", data)
        setGeneralInfo(data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setGeneralLoading(false);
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
      })
    }
  }

 
  const handleImageChange = (val: string) => setEditedImage(val)
  
  return (
    <div className="crosscheck-root">
      {Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI) && (
        <div>
          <p>Enum Dropdown Example</p>
          <select onChange={handleSelect}>
            {Object.keys(ModalActionEnum).map(key => (
              <option key={key} value={ModalActionEnum[key]}>
                {ModalActionEnum[key]}
              </option>
            ))}
          </select>
        </div>
      )}

      {isModalOpen.isOpen && (
        <Modal
          className={style.modalStyle}
          isModalOpen={isModalOpen.isOpen}
          handleClose={() => setIsModalOpen({ isOpen: false, type: "" })}
        >
          <ViewInfo
            onSaveImage={handleImageChange}
            type={isModalOpen.type}
            data={isModalOpen.data}
          />
          <GeneralInfo
            generalInfo={generalInfo}
            generalLoading={generalLoading}
          />
          <DevtoolsInfo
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
