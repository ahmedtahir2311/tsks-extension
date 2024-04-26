import { useEffect, useState } from "react";
import { ImageEditor, Modal } from "../../../components";
import { checkChecks, getAllDataFromModal } from "../../../common";
import "../../../assets/extension-main.css";
import { GeneralInfoType } from "../../../types/general-info";
import { reduxStore } from "../../../utils/redux-store";
import { useNavigate } from "react-router-dom";
import {
  STORE_CAPTURING_STATE,
  storeCapturingState,
} from "../../../store/actions";

function ScreenshotUI(props) {
  // const [generalInfo, setGeneralInfo] = useState<GeneralInfoType>();
  const [imageForEditor, setImageForEditor] = useState<string>("");
  const [editedImage, setEditedImage] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const navigate = useNavigate();

  //TODO#REMOVE
  // No need As It is Already stored in Redux
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const data = await getAllDataFromModal();
  //       setGeneralInfo(data);
  //     } catch (error) {
  //       console.error("Error fetching data:", error);
  //     }
  //   };
  //   fetchData();
  // }, []);

  useEffect(() => {
    (async () => {
      const captureURL = await reduxStore.get("captureURL");
      if (typeof captureURL === "string") {
        setImageForEditor(captureURL);
        setEditedImage(captureURL);
      } else if (typeof captureURL === "object") {
        if (captureURL?.length > 0) {
          mergeAndOpenInEditor(captureURL);
        }
      }
    })();
  }, []);

  //TODo Will be used After #REMOVE Login USed in above useEffect
  // useEffect(() => {
  //   if (props?.imageUrls?.length > 0) {
  //     mergeAndOpenInEditor(props?.imageUrls);
  //   }
  // }, [props?.imageUrls]);

  const copyImageToClipboard = async () => {
    if (!navigator.clipboard || !window.ClipboardItem) {
      console.error("Clipboard API not available");
      return;
    }

    try {
      const response = await fetch(editedImage);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob,
        }),
      ]);
    } catch (error) {
      console.error("Failed to copy image:", error);
    }
  };

  const onSubmit = async () => {
    try {
      setIsSubmitting(true);
      const body = {
        // country: generalInfo?.geoLocation,
        // viewPortSize: generalInfo?.screenDimension,
        type: "selectedAreaScreenshot",
        source: editedImage,
      };
      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      setIsSubmitting(false);
      if (resp.data) window.open(resp.data, "_blank");
      props.reset();
      return true;
    } catch (error) {
      console.error("Submit error:", error);
      setIsSubmitting(false);
      return false;
    }
  };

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
        setImageForEditor(mergedImageDataUrl);
        setEditedImage(mergedImageDataUrl);
      })
      .catch((error) => {
        console.error("Failed to load images:", error);
      });
  };

  const downloadImage = () => {
    // Create a link element
    const link = document.createElement("a");
    // Set the href to the base64 string
    link.href = editedImage;
    // Set the download attribute with a filename
    link.download = "downloaded_image.png";
    // Append the link to the body
    document.body.appendChild(link);
    // Simulate a click on the link
    link.click();
    // Remove the link from the body
    document.body.removeChild(link);
  };

  const onModalClose = async () => {
    const lastActiveTab = await reduxStore.get("lastActiveTab");

    await reduxStore.set({
      type: STORE_CAPTURING_STATE,
      payload: {
        isCapturing: false,
        captured: false,
      },
    });
    await chrome.tabs.sendMessage(lastActiveTab, {
      action: "iframe",
      showIframe: false,
    });
  };

  return (
    <div className="crosscheck-modal" style={{ position: "relative" }}>
      <Modal
        isModalOpen={true}
        handleClose={onModalClose}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
        handleDownload={downloadImage}
        allowCopy={true}
        handleCopy={copyImageToClipboard}
      >
        {imageForEditor && (
          <ImageEditor base64Image={imageForEditor} onSave={setEditedImage} />
        )}
      </Modal>
    </div>
  );
}

export default ScreenshotUI;
