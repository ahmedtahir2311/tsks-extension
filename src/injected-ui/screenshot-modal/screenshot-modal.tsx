import { useEffect, useState } from "react";
import { ImageEditor, Modal } from "../../components";
import { checkChecks } from "../../common";
import { reduxStore } from "../../utils/redux-store.util";
import { STORE_CAPTURING_STATE } from "../../store/actions";
import { toast } from "react-toastify";
import { getGeneralInfo } from "../../utils/device-info";

function ScreenshotUI(props) {
  const [imageForEditor, setImageForEditor] = useState<string>(props.data);
  const [editedImage, setEditedImage] = useState<string>(props.data);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (props?.imageUrls?.length > 0) {
      mergeAndOpenInEditor(props?.imageUrls);
    }
  }, [props?.imageUrls]);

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

  async function copyToClipboard(text) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        console.log("Text copied to clipboard successfully:", text);
        toast.success("Link copied to clipboard successfully");
      })
      .catch((error) => {
        console.error("Error copying Link to clipboard:", error);
        toast.error("Error copying Link to clipboard");
      });
  }

  const onSubmit = async ({
    comment,
    file,
    deviceInfo,
  }: {
    comment?: string;
    file?: any;
    deviceInfo?: any;
  }) => {
    try {
      setIsSubmitting(true);
      const body = {
        type: "selectedAreaScreenshot",
        source: editedImage,
        ...(comment ? { comment } : {}),
        ...(file?.length ? { file } : {}),
        ...(deviceInfo ? { deviceInfo } : {}),
      };
      const extensionSettings = await reduxStore.getStates("extensionSettings");

      // Make API call to check checks
      const { resp }: any = await checkChecks(body);
      if (resp.data.msg) {
        setIsSubmitting(false);
        toast.success(resp.data.msg);
        if (resp.data.link) {
          await copyToClipboard(resp.data.link);

          extensionSettings?.openInNewTab &&
            window.open(resp.data.link, "_blank");
        }
        closeHandler();
        return true;
      } else if (resp.data.error) {
        console.error(resp.data.error);
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error.message);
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

  const closeHandler = async () => {
    const initialState = {
      captureTabId: 0,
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

    props.reset();
  };

  useEffect(() => {
    (async () => {
      chrome.runtime.onMessage.addListener(
        async (message, sender, sendResponse) => {
          if (message.action === "submitScreenShot") {
            const deviceInfo = await getGeneralInfo();
            console.log("Message screenShot Receive", {
              comment: "",
              file: [],
              deviceInfo,
            });
            onSubmit({ comment: "", file: [], deviceInfo });
          }
        }
      );
    })();
  }, []);

  return (
    <div className="crosscheck-modal" style={{ position: "relative" }}>
      <Modal
        isModalOpen={true}
        handleClose={closeHandler}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
        handleDownload={downloadImage}
        allowCopy={true}
        handleCopy={copyImageToClipboard}
        allowComments
      >
        {imageForEditor && (
          <ImageEditor base64Image={imageForEditor} onSave={setEditedImage} />
        )}
      </Modal>
    </div>
  );
}

export default ScreenshotUI;
