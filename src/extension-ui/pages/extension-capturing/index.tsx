import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { reduxStore } from "../../../utils/redux-store";

import style from "./style.module.scss";
import { CustomButton } from "../../../components";
import {
  STORE_CAPTURE_URL,
  STORE_CAPTURING_STATE,
} from "../../../store/actions";
import { checkChecks } from "../../../common";

const TimerDelayExtension = ({ capturingState, setCapturingState }) => {
  const [searchParams] = useSearchParams();
  const [delay, setDelay] = useState(-1);
  const [URL, setURL] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      const seconds = await reduxStore.get("delay");
      if (seconds) {
        setDelay(seconds);
      }
    })();

    const interval = setInterval(() => {
      setDelay((prevSeconds) => {
        if (prevSeconds > 0) {
          return prevSeconds - 1;
        } else {
          clearInterval(interval); // Stop the timer when seconds reach zero

          return prevSeconds;
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (delay === 0 && !capturingState.captured) {
      window.close();
    }
    (async () => {
      if (!delay || capturingState.captured) {
        const captureURL = await reduxStore.get("captureURL");
        if (typeof captureURL === "object" && captureURL.length > 0) {
          mergeAndOpenInEditor(captureURL);
        } else {
          setURL(captureURL);
        }
      }
    })();
  }, [delay]);

  const mergeAndOpenInEditor = (imageUrls) => {
    const loadImage = (url) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "Anonymous"; // This might be necessary for loading images from different origins
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });
    };

    // Load all images
    const imageLoadPromises = imageUrls.map(loadImage);

    Promise.all(imageLoadPromises)
      .then((images) => {
        // Create a canvas
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Calculate the total height and maximum width of all images
        let totalHeight = 0;
        let maxWidth = 0;

        images.forEach((img) => {
          totalHeight += img.height;
          maxWidth = Math.max(maxWidth, img.width);
        });

        // Set canvas size
        canvas.width = maxWidth;
        canvas.height = totalHeight;

        // Draw images on the canvas
        let cumulativeHeight = 0;
        images.forEach((img) => {
          ctx.drawImage(img, 0, cumulativeHeight, img.width, img.height);
          cumulativeHeight += img.height;
        });

        // Convert canvas to a data URL
        const mergedImageDataUrl = canvas.toDataURL("image/png");
        // Pass the merged image data URL to the ImageEditor component
        setURL(mergedImageDataUrl);
        // setEditedImage(mergedImageDataUrl);
      })
      .catch((error) => {
        console.error("Failed to load images:", error);
      });
  };

  const onDeleteCheck = async () => {
    const lastActiveTab = await reduxStore.get("lastActiveTab");
    await reduxStore.set({
      type: STORE_CAPTURING_STATE,
      payload: { isCapturing: false, captured: false },
    });
    await reduxStore.set({ type: STORE_CAPTURE_URL, payload: "" });
    setURL("");
    setCapturingState({ isCapturing: false, captured: false });

    await chrome.tabs.sendMessage(lastActiveTab, {
      action: "iframe",
      showIframe: false,
    });
  };

  const onCreateCheck = async () => {
    try {
      setIsSubmitting(true);
      const body = {
        // country: generalInfo?.geoLocation,
        // viewPortSize: generalInfo?.screenDimension,
        type: "selectedAreaScreenshot",
        source: URL,
      };
      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      await onDeleteCheck();
      setIsSubmitting(false);
      if (resp.data) window.open(resp.data, "_blank");
      // props.reset();
      return true;
    } catch (error) {
      console.error("Submit error:", error);
      setIsSubmitting(false);
      return false;
    }
  };

  return capturingState.isCapturing ? (
    <div className={style.main}>
      <p className={style.text}>Screenshot will be Captured in </p>

      <div className={style.timerDiv}>
        <p className={style.timer}>{`${delay} Sec`}</p>
      </div>
    </div>
  ) : capturingState.captured ? (
    <div className={style.main}>
      <p className={style.text}>Screenshot Captured</p>

      <div className={style.imgWrapper}>
        <img src={URL} alt="img" />
      </div>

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
    </div>
  ) : (
    <div className={style.main}>
      <div className={style.btnWrapper}>
        <CustomButton
          text={"Back TO Extension"}
          btnClass={style.btn}
          handleClick={onDeleteCheck}
          // disabled={isSubmitting}
          // isLoading={isSubmitting}
        />
      </div>
    </div>
  );
};

export default TimerDelayExtension;
