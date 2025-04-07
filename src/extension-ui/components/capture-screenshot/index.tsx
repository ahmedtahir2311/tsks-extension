import { useState } from "react";

import Dropdown from "../../../components/drop-down";

import {
  captureFullPageScreenshot,
  captureScreenShot,
  startSelection,
  stopScreenshotExecutionFullPage,
} from "../../../common";

import CaptureScreenshotIcon from "../../../assets/icons/capture-screenshot.svg";
import style from "./capture-screenshot.module.scss";
import { useSearchParams } from "react-router-dom";

const CaptureScreenshot = ({ isSelecting }) => {
  const [selectedDelay, setSelectedDelay] = useState<number>(0);

  const handleSelect = (value: number) => {
    setSelectedDelay(value);
  };

  const handleSelectedArea = () => {
    //do Initator
    startSelection({ delay: selectedDelay });
    window.close();
  };

  const onDelete = async () => {
    await stopScreenshotExecutionFullPage();
    // setSelecting(false);
  };

  const handleVisibleArea = () => {
    captureScreenShot({ delay: selectedDelay });
    window.close();
  };

  const handleFullPage = () => {
    captureFullPageScreenshot({ delay: selectedDelay });
    window.close();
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
      {isSelecting ? (
        <div className={style.buttonsGroup}>
          <button className={style.button} onClick={onDelete}>
            Exit Screenshot Mode
          </button>
        </div>
      ) : (
        <div className={style.buttonsGroup}>
          <button className={style.button} onClick={handleSelectedArea}>
            Selected Area
          </button>
          <button
            className={style.button}
            style={{
              borderRight: "1px solid rgba(0, 0, 0, .12)",
              borderLeft: "1px solid rgba(0, 0, 0, .12)",
            }}
            onClick={handleVisibleArea}
          >
            Visible Area
          </button>
          <button className={style.button} onClick={handleFullPage}>
            Full Page
          </button>
        </div>
      )}
    </div>
  );
};

export default CaptureScreenshot;

const options = [
  { label: "0 seconds", value: 0 },
  { label: "3 seconds", value: 3 },
  { label: "5 seconds", value: 5 },
];

/**
 *
 *
 * onclick
 * setInitiator();
 * performAction();
 *
 *
 */
