import { useEffect, useState } from "react";
import { record } from "rrweb";
import { Modal } from "../components";

function InjectedApp() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  chrome.runtime.onMessage.addListener(function (
    request,
    sender,
    sendResponse
  ) {
    // Handle the message from the extension UI
    if (request.action === "SHOW_MODAL") {
      // Do something in the injected UI (e.g., set state to open the modal)
      setIsModalOpen(true);
    }
  });

  return (
    <div className="crosscheck-root">
      {isModalOpen && (
        <Modal isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen} />
      )}
    </div>
  );
}

export default InjectedApp;
