import React, { useEffect, useState } from "react";

import { reduxStore } from "../../../../utils/redux-store.util";
import actions, {
  STORE_CAPTURING_STATE,
  capturingState,
} from "../../../../store/actions";
import { CustomButton } from "../../../../components";
import { GeneralInfoType } from "../../../../types/general-info";
import {
  checkChecks,
  deleteRecordingFromExtension,
  getAllDataFromModal,
  stopRecordingFromExtension,
  submitVideoFromExtension,
  toggleMicFromExtension,
  toggleRecordingFromExtension,
} from "../../../../common";
import { useNavigate } from "react-router-dom";

import DelIcon from "../../../../assets/icons/del";

import MicOnIcon from "../../../../assets/icons/mic-icon";
import MicOffIcon from "../../../../assets/icons/mic-off-icon";
import PausePurpleIcon from "../../../../assets/icons/pause-purple-icon";
import ResumeIcon from "../../../../assets/icons/resume";
import StopRedIcon from "../../../../assets/icons/stop-red-icon";

import style from "../style.module.scss";
import style2 from "./style.module.scss";
import { toast } from "react-toastify";
const Buttons = ({ setCapturingState, states, setIsActive, isActive }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalInfo, setGeneralInfo] = useState<GeneralInfoType>();

  const navigate = useNavigate();
  const {
    isRecording,
    isPaused,
    isCaptured,
    isRecorded,
    enableMic,
    type,
    capturedUrl,
  } = states;
  const [audioPermission, setAudioPermission] = useState(enableMic || false);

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
      //for Recording
      isRecording: false,
      isPaused: false,
      isRecorded: false,
      totalSeconds: 0,
      enableMic: false,
      videoURL: "",

      //universal
      isDelayed: false,
      delay: 0,
      type: "",

      //screenshot
      isSelecting: false,
      isCaptured: false,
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
        source: capturedUrl,
      };
      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      if (resp.data.msg) {
        setIsSubmitting(false);
        toast.success(resp.data.msg);
        if (resp.data.link) {
          navigator.clipboard
            .writeText(resp.data.link)
            .then(() => {
              // Success message if link is copied successfully
              toast.info("Link copied to clipboard");
            })
            .catch((error) => {
              // Error message if copying to clipboard fails
              console.error("Copy to clipboard error:", error);
              toast.error("Failed to copy link to clipboard");
            });
          window.open(resp.data.link, "_blank");
        }
        await onDeleteCheck();
        return true;
      } else if (resp.data.error) {
        throw new Error(resp.data.error);
      }
    } catch (error) {
      console.error("Submit error:", error);
      console.log({ error });
      toast.error(error.message);
      setIsSubmitting(false);
      return false;
    }
  };

  //for Recording
  const handleStopRecording = () => {
    stopRecordingFromExtension();
    window.close();
  };

  const handlePause = async () => {
    toggleRecordingFromExtension();

    setCapturingState((pre) => ({
      ...pre,
      isRecording: !isActive ? true : false,
      isPaused: isActive ? true : false,
    }));

    setIsActive((pre) => !pre);
  };

  const handleAudioPermission = () => {
    toggleMicFromExtension();
    setCapturingState((pre) => ({
      ...pre,
      enableMic: !audioPermission ? true : false,
    }));
    setAudioPermission((pre) => !pre);
  };

  const handleDeleteRecording = async () => {
    await deleteRecordingFromExtension();

    const initialState = {
      //for Recording
      isRecording: false,
      isPaused: false,
      isRecorded: false,
      totalSeconds: 0,
      enableMic: false,
      videoURL: "",

      //universal
      isDelayed: false,
      delay: 0,
      type: "",

      //screenshot
      isSelecting: false,
      isCaptured: false,
      capturedUrl: "",
    };

    await reduxStore.dispatch({
      type: STORE_CAPTURING_STATE,
      payload: initialState,
    });
    setCapturingState(initialState);
    navigate("/");
  };

  const onVideoSubmit = async () => {
    await submitVideoFromExtension();
    await onDeleteCheck();
  };

  return isCaptured || isRecorded ? (
    <div className={style.btnWrapper}>
      <CustomButton
        text={"Delete Check"}
        btnClass={style.btn}
        handleClick={onDeleteCheck}
        disabled={isSubmitting}
        startCompo={<DelIcon />}
      />

      <CustomButton
        text={"Create Check"}
        btnClass={style.generalBtn}
        handleClick={type === "Screenshot" ? onCreateCheck : onVideoSubmit}
        disabled={isSubmitting}
        isLoading={isSubmitting}
      />
    </div>
  ) : isRecording || isPaused ? (
    <div className={style2.frame}>
      <div className={style2.wrapper}>
        {" "}
        <div
          className={style2["delete-wrapper"]}
          onClick={handleDeleteRecording}
        >
          <DelIcon />
        </div>
        <div className={style2["icon-wrapper"]} onClick={handleAudioPermission}>
          {audioPermission ? <MicOnIcon /> : <MicOffIcon />}
        </div>
      </div>
      <img className={style2.line} src="img/line-262.svg" alt="line" />
      <div className={style2.div} onClick={handlePause}>
        {isActive ? <PausePurpleIcon /> : <ResumeIcon />}
        <div className={style2["div-2"]} onClick={handleStopRecording}>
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
