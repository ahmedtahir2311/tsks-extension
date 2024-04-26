import { useEffect, useState } from "react";

import Dropdown from "../../../components/drop-down";

import { screenshotAction, showPage } from "../../../common";
import CaptureScreenshotIcon from "../../../assets/icons/capture-screenshot.svg";
import style from "./capture-screenshot.module.scss";
import {
  ModalActionEnum,
  ModalRoutesEnum,
  ModalSubActionEnum,
} from "../../../enums/ModalActionEnum.enum";
import { reduxStore } from "../../../utils/redux-store";
import { STORE_DELAY } from "../../../store/actions";
import { useNavigate } from "react-router-dom";

const CaptureScreenshot = () => {
  const [selectedDelay, setSelectedDelay] = useState<number>(0);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDelay = async () => {
      const delay = await reduxStore.get("delay");
      setSelectedDelay(delay);
    };

    fetchDelay();
  }, []);

  const handleSelect = (value: number) => {
    setSelectedDelay(value);

    reduxStore.set({
      type: STORE_DELAY,
      payload: value,
    });
  };
  //remove
  // const handleSelectedArea = () => {
  //   chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  //     chrome.tabs.sendMessage(
  //       tabs[0].id,
  //       {
  //         action: "startSelection",
  //         data: { delay: selectedDelay },
  //       },
  //       () => {
  //         window.close();
  //       }
  //     );
  //   });
  // };

  const showPageHandler = (props) => {
    showPage({
      ...props,
    });
    window.close();
  };

  const handleSelectedArea = async () => {
    const lastActiveTab = await reduxStore.get("lastActiveTab");

    await chrome.tabs.sendMessage(
      lastActiveTab, // Tab ID
      {
        action: "showIframeAndReroute",
        showIframe: true,
        route: ModalRoutesEnum.CAPTURE_SCREENSHOT_SELECTION,
      },
      () => {
        window.close();
      }
    );
  };

  return (
    <div className={style.dottedLine}>
      <div className={style.titleContainer}>
        <div className={style.titleOnly}>
          <img src={CaptureScreenshotIcon} />
          <p>Capture Screenshot</p>
        </div>

        <Dropdown
          defaultValue={selectedDelay}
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
            showPageHandler({
              route: ModalRoutesEnum.CAPTURE_SCREENSHOT_MODAL,
              show: true,
              type: ModalActionEnum.CAPTURE_SCREENSHOT,
              subAction: ModalSubActionEnum.CAPTURE_SCREENSHOT_VISIBLE_AREA,
            });
          }}
        >
          Visible Area
        </button>
        <button
          className={style.button}
          onClick={() => {
            showPage({
              route: ModalRoutesEnum.CAPTURE_SCREENSHOT_MODAL,
              show: true,
              type: ModalActionEnum.CAPTURE_SCREENSHOT,
              subAction: ModalSubActionEnum.CAPTURE_SCREENSHOT_FULL_AREA,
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
