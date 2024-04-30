import React, { useEffect, useState } from "react";

import style from "../style.module.scss";
import { reduxStore } from "../../../../utils/redux-store.util";

const View = ({ states, capturedUrl }) => {
  const { isDelayed, isCaptured } = states;

  const [URL, setURL] = useState("");
  const [delay, setDelay] = useState(-1);

  useEffect(() => {
    (async () => {
      const state = await reduxStore.getStates("capturingState");
      const delay = state.delay;
      if (delay) {
        console.log("I am Setting Delay ");
        setDelay(delay);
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
    if (delay === 0 && !isCaptured) {
      window.close();
    }

    (async () => {
      if (isCaptured) {
        const captureURL = capturedUrl;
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

  return isDelayed && delay ? (
    <div className={style.timerDiv}>
      <p className={style.timer}>{`${delay} Sec`}</p>
    </div>
  ) : isCaptured ? (
    <div className={style.imgWrapper}>
      <img src={URL} alt="img" />
    </div>
  ) : (
    <></>
  );
};

export default View;

// : isRecorded ? (
//     <div className={style.imgWrapper}>
//       <img src={""} alt="img" />
//     </div>
//   ) :

//   : isRecording || isPaused ? (
//     <div className={style.timerDiv}>
//       <p className={style.timer}>{`${delay} Sec`}</p>
//     </div>
//   ) :
