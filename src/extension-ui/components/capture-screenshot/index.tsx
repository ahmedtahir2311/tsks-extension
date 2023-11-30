import React from "react";
import CaptureScreenshotIcon from "../../../assets/icons/capture-screenshot-icon";
import { showModalByType } from "../../../common";

const Index = () => {
  //screen capture function

  return (
    <div
      className="p-2.5 flex gap-2.5 border border-black rounded-xl cursor-pointer	"
      onClick={() => showModalByType("screenCapture")}
    >
      <CaptureScreenshotIcon />
      <p className="text-base font-semibold	text-neutral-700">
        Capture Screenshot
      </p>
    </div>
  );
};

export default Index;
