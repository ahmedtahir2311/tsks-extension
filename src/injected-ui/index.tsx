import { useEffect, useMemo, useState } from "react";
import { Modal } from "../components";
import GeneralInfo from "./general-info";
import ViewInfo from "./view-info";
import DevtoolsInfo from "./devtools-info";

import { useInstantRecord } from "../hooks/useInstantRecord.hook";
import { useReactMediaRecorder } from "react-media-recorder-2";
import { checkMicrophonePermission } from "../utils/permissions";

interface ModalState {
  isOpen: boolean;
  type: string;
  data?: any; // Optional property for data
}

function InjectedApp() {
  const [isModalOpen, setIsModalOpen] = useState<ModalState>({
    isOpen: false,
    type: "",
  });

  const [audioPermission, setAudioPermission] = useState<boolean>(false);

  useEffect(() => {
    const getMicrophonePermission = async () => {
      const permission = await checkMicrophonePermission();
      setAudioPermission(permission);
    };

    getMicrophonePermission();
  }, []);

  // const { startRecording } = useInstantRecord();
  const { startRecording, mediaBlobUrl } = useReactMediaRecorder({
    video: true,
    screen: true,
    audio: audioPermission, // Set audio based on microphone permission
    onStop(blobUrl, blob) {
      setIsModalOpen({ isOpen: true, type: "screenRecording", data: blobUrl });
      console.log(blob, blobUrl);
    },
  });

  useEffect(() => {
    chrome.runtime?.onMessage?.addListener(function (
      request,
      sender,
      sendResponse
    ) {
      if (request.action === "captureScreenShot") {
        console.log(request);
        //#todo request has a data property init ,you will be needing type to specify which type of modals should be opened
        setIsModalOpen({
          isOpen: true,
          type: request.action,
          data: request.data.captureUrl,
        });
      } else if (request.action === "screenRecordingStart") {
        startRecording();
      } else if (request.action === "START_RECORDING") {
        // this function is going to initialize the Recording
        // startRecording();
        // console.log("Injection Successfully And Ask for Recordings");
      }
    });
  }, []);

  return (
    <div className="crosscheck-root">
      {isModalOpen.isOpen && (
        <Modal
          isModalOpen={isModalOpen.isOpen}
          handleClose={() => setIsModalOpen({ isOpen: false, type: "" })}
        >
          <ViewInfo type={isModalOpen.type} data={isModalOpen.data} />
          <GeneralInfo />
          <DevtoolsInfo />
        </Modal>
      )}
      {/* #todo: initialize Recording */}
      {/* <Recording /> */}
    </div>
  );
}

export default InjectedApp;
