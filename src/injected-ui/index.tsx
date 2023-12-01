import { useEffect, useState } from "react";
import { record } from "rrweb";
import { Modal } from "../components";
import Recording from "./recording";

function InjectedApp() {
  const [isModalOpen, setIsModalOpen] = useState(false);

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
