import { useEffect, useState } from "react";
import { Modal } from "../components";
import Recording from "./recording";
import { useInstantRecord } from "../hooks/useInstantRecord.hook";

function InjectedApp() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { startRecording } = useInstantRecord();

  useEffect(() => {
    chrome.runtime.onMessage.addListener(function (
      request,
      sender,
      sendResponse
    ) {
      if (request.action === "SHOW_MODAL") {
        //#todo request has a data property init ,you will be needing type to specify which type of modals should be opened
        setIsModalOpen(true);
      } else if (request.action === "START_RECORDING") {
        console.log("Injection Successfully And Ask for Recordings");
        // this function is going to initialize the Recording
        // startRecording();
      }
    });
  }, []);

  return (
    <div className="crosscheck-root">
      {isModalOpen && (
        <Modal isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen} />
      )}
      {/* #todo: initialize Recording */}
      {/* <Recording /> */}
    </div>
  );
}

export default InjectedApp;
