import { useEffect, useState } from "react";
import { record } from "rrweb";
import { Modal } from "../components";

function InjectedApp() {
  const [isRecordingModelOpen, setIsRecordingModelOpen] = useState(false);

  return (
    <div className="crosscheck-root">
      <Modal />
    </div>
  );
}

export default InjectedApp;
