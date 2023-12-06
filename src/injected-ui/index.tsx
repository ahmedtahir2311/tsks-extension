import { useEffect, useState } from "react";
import {
  Modal,
  Tabs,
  ButtonCustom,
  FilterTag,
  ResizableTable,
} from "../components";
import ConsoleText from "../components/console";
import { useInstantRecord } from "../hooks/useInstantRecord.hook";

import downloadIcon from "../assets/icons/download.svg";
import bugIcon from "../assets/icons/bug.svg";
import shareIcon from "../assets/icons/share.svg";

import style from "./injected.module.scss";
import GeneralInfo from "./general-info";
import ViewInfo from "./view-info";
import DevtoolsInfo from "./devtools-info";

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

  const { startRecording } = useInstantRecord();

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
          data: request.data,
        });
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
          <ViewInfo />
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
