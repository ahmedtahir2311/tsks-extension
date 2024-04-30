import React, { useEffect, useState } from "react";

import { reduxStore } from "../../../../utils/redux-store.util";
import { STORE_CAPTURING_STATE } from "../../../../store/actions";
import { CustomButton } from "../../../../components";
import { GeneralInfoType } from "../../../../types/general-info";
import {
  checkChecks,
  getAllDataFromModal,
  showModalByType,
} from "../../../../common";
import { useNavigate } from "react-router-dom";

import DelIcon from "../../../../assets/icons/del";

import MicOffIcon from "../../../../assets/icons/mic-off-icon";
import PausePurpleIcon from "../../../../assets/icons/pause-purple-icon";
import ResumeIcon from "../../../../assets/icons/resume";
import StopRedIcon from "../../../../assets/icons/stop-red-icon";

import style from "../style.module.scss";
import style2 from "./style.module.scss";
const Buttons = ({ setCapturingState, states }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalInfo, setGeneralInfo] = useState<GeneralInfoType>();

  const navigate = useNavigate();
  const { isRecording, isPaused, isCaptured, isRecorded } = states;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllDataFromModal();
        setGeneralInfo(data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const onDeleteCheck = async () => {
    const initialState = {
      isSelecting: false,

      isDelayed: false,
      isCaptured: false,
      delay: 0,
      type: "",
      capturedUrl: "",
    };
    await reduxStore.dispatch({
      type: STORE_CAPTURING_STATE,
      payload: initialState,
    });
    setCapturingState(initialState);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, {
        action: "reset",
        data: {},
      });
      navigate("/");
    });
  };

  const onCreateCheck = async () => {
    try {
      setIsSubmitting(true);
      const body = {
        country: generalInfo?.geoLocation,
        viewPortSize: generalInfo?.screenDimension,
        type: "selectedAreaScreenshot",
        source: URL,
      };
      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      await onDeleteCheck();
      setIsSubmitting(false);
      if (resp.data) window.open(resp.data, "_blank");
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "reset",
          data: {},
        });
      });
      return true;
    } catch (error) {
      console.error("Submit error:", error);
      setIsSubmitting(false);
      return false;
    }
  };

  //for Recording
  const handleStopRecording = () => {
    showModalByType("stopScreenRecording");
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, {
        action: "reset",
        data: {},
      });
    });
  };

  return isCaptured || isRecorded ? (
    <div className={style.btnWrapper}>
      <CustomButton
        text={"Delete Check"}
        btnClass={style.btn}
        handleClick={onDeleteCheck}
        disabled={isSubmitting}
        // isLoading={isSubmitting}
        startCompo={<DelIcon />}
      />

      <CustomButton
        text={"Create Check"}
        btnClass={style.generalBtn}
        handleClick={onCreateCheck}
        disabled={isSubmitting}
        isLoading={isSubmitting}
      />
    </div>
  ) : isRecording || isPaused ? (
    <div className={style2.frame}>
      <div className={style2.wrapper}>
        {" "}
        <div className={style2["delete-wrapper"]}>
          <DelIcon />
        </div>
        <div className={style2["icon-wrapper"]}>
          <MicOffIcon />
        </div>
      </div>
      <img className={style2.line} src="img/line-262.svg" alt="line" />
      <div className={style2.div}>
        <PausePurpleIcon />
        <div className={style2["div-2"]}>
          <StopRedIcon />
          <div className={style2["time-wrapper"]}>
            <div className={style2.time}>Stop Recording</div>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <></>
  );
};

export default Buttons;
