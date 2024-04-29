import { useState } from "react";

import Dropdown from "../../../components/drop-down";

import { screenshotAction } from "../../../common";
import CaptureScreenshotIcon from "../../../assets/icons/capture-screenshot.svg";
import style from "./capture-screenshot.module.scss";
import { ModalActionEnum } from "../../../enums/ModalActionEnum.enum";

const CaptureScreenshot = () => {
  const [selectedDelay, setSelectedDelay] = useState<number>(0);

  const handleSelect = (value: number) => {
    setSelectedDelay(value);
  };

  const handleSelectedArea = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(
        tabs[0].id,
        {
          action: "startSelection",
          data: { delay: selectedDelay },
        },
        () => {
          window.close();
        }
      );
    });
  };

  const handleDelay = ({ fnProps }) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(
        tabs[0].id,
        {
          action: "startScreenTimer",
          data: { delay: selectedDelay, fnProps },
        },
        () => {
          window.close();
        }
      );
    });
  };

  return (
    <div className={style.dottedLine}>
      <div className={style.titleContainer}>
        <div className={style.titleOnly}>
          <img src={CaptureScreenshotIcon} />
          <p>Capture Screenshot</p>
        </div>

        <Dropdown
          defaultValue={0}
          options={options}
          noOptionsHeader={false}
          optionsHeader="Delay"
          label={`${selectedDelay}s delay`}
          onSelect={handleSelect}
        />
      </div>
      <div className={style.buttonsGroup}>
        <button className={style.button} onClick={handleSelectedArea}>
          Selected Area
        </button>
        <button
          className={style.button}
          style={{
            borderRight: "1px solid #2A2C33",
            borderLeft: "1px solid #2A2C33",
          }}
          onClick={() => {
            handleDelay({
              fnProps: {
                delay: selectedDelay,
                type: ModalActionEnum.CAPTURE_SCREENSHOT,
              },
            });

            window.close();
          }}
        >
          Visible Area
        </button>
        <button
          className={style.button}
          onClick={() => {
            screenshotAction({
              delay: selectedDelay,
              type: ModalActionEnum.CAPTURE_FULL_PAGE_SCREENSHOT,
            });
            window.close();
          }}
        >
          Full Page
        </button>
      </div>
    </div>
  );
};

export default CaptureScreenshot;

const options = [
  { label: "0 seconds", value: 0 },
  { label: "3 seconds", value: 3 },
  { label: "5 seconds", value: 5 },
];
