import React, { useEffect, useState } from "react";

import style from "../style.module.scss";
import { reduxStore } from "../../../../utils/redux-store.util";
import { STORE_CAPTURING_STATE } from "../../../../store/actions";
import { CustomButton } from "../../../../components";
import { GeneralInfoType } from "../../../../types/general-info";
import { checkChecks, getAllDataFromModal } from "../../../../common";
import { useNavigate } from "react-router-dom";

const Buttons = ({ setCapturingState }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalInfo, setGeneralInfo] = useState<GeneralInfoType>();

  const navigate = useNavigate();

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
  return (
    <div className={style.btnWrapper}>
      <CustomButton
        text={"Delete Check"}
        btnClass={style.btn}
        handleClick={onDeleteCheck}
        disabled={isSubmitting}
        // isLoading={isSubmitting}
      />
      <CustomButton
        text={"Create Check"}
        btnClass={style.generalBtn}
        handleClick={onCreateCheck}
        disabled={isSubmitting}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default Buttons;
