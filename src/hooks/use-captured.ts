import { useEffect, useMemo, useState } from "react";

import { reduxStore } from "../utils/redux-store.util";

import {
  createCheck,
  getCheckTagsScript,
  getProjectsScript,
  createProjectScript,
  createTagScript,
} from "../common";
import { toast } from "react-toastify";

const useCaptured = () => {
  const [captured, setCaptured] = useState<any>({
    type: "",
    source: "",
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  useEffect(() => {
    // ============================================
    // OLD LOGIC: Direct chunk reconstruction and blob creation
    // This approach reads chunks from Redux, reconstructs them into a blob,
    // and creates a URL. Commented out in favor of streaming approach.
    // ============================================
    
    // const getCapturedData = async () => {
    //   const state = await reduxStore.getStates("captured");

    //   const videoChunks = [];
    //   for (let i = 0; i < state.total; i++) {
    //     const chunk = await reduxStore.getStates(`videoChunks-${i}`);
    //     if (chunk) videoChunks.push(chunk);
    //   }

    //   // decode each chunk to bytes
    //   const binaryParts = videoChunks.map((chunk, i) => {
    //     const base64 = chunk.split(",")[1];
    //     const binary = atob(base64);
    //     const len = binary.length;
    //     const bytes = new Uint8Array(len);
    //     for (let j = 0; j < len; j++) bytes[j] = binary.charCodeAt(j);
    //     return bytes;
    //   });

    //   // merge them
    //   const totalLength = binaryParts.reduce((acc, arr) => acc + arr.length, 0);
    //   const merged = new Uint8Array(totalLength);
    //   let offset = 0;
    //   for (const bytes of binaryParts) {
    //     merged.set(bytes, offset);
    //     offset += bytes.length;
    //   }

    //   // make a blob and create object URL
    //   const blob = new Blob([merged], { type: "video/webm" });

    //   const blobUrl = URL.createObjectURL(blob);

    //   setCaptured({ ...state, source: blobUrl });
    // };

    // ============================================
    // NEW LOGIC: Streaming approach (similar to bubble.html/bubble.js)
    // Listen for video stream URL from service worker
    // Instead of reconstructing chunks in UI, the service worker
    // reconstructs them and sends the stream URL directly
    // ============================================
    
    // Set up message listener for stream URL from service worker
    const handleMessage = (request) => {
      if (request.action === "videoStreamReady") {
        console.log("Received video stream URL from service worker");
        setCaptured((prev) => ({ ...prev, source: request.streamUrl }));
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);

    // Cleanup listener on unmount
    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);

  const captureType = useMemo(
    () =>
      [
        "visibleScreenshot",
        "fullPageScreenshot",
        "selectedAreaScreenshot",
      ].includes(captured.type)
        ? "Screenshot"
        : captured.type === "instantReplay"
        ? "Instant Replay"
        : "Recording",
    [captured.type]
  );

  const discardCapture = async () => {
    await reduxStore.dispatch({ type: "discardRecording" });
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Make API call to check checks
      const res: any = await createCheck();

      if (res.data.msg) {
        toast.success(res.data.msg);
        setIsSubmitting(false);
        return true;
      } else if (res.data.error) {
        console.error(res?.data?.error);
        toast.error(res?.data?.error?.msg || res?.data?.error);
        setIsSubmitting(false);
        return false;
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error?.message);
      return false;
    }
    setIsSubmitting(false);
  };

  const handleCopy = async () => {
    if (captureType === "Screenshot") {
      if (!navigator.clipboard || !window.ClipboardItem) {
        return;
      }

      try {
        const response = await fetch(captured.source);
        const blob = await response.blob();
        await navigator.clipboard.write([
          new ClipboardItem({
            [blob.type]: blob,
          }),
        ]);
      } catch (error) {
        console.error("Failed to copy image:", error);
      }
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    const link = document.createElement("a");
    link.href = captured?.source;
    if (captureType === "Recording") {
      link.download = "downloaded_video.mp4";
    } else if (captureType === "Screenshot") {
      const captured = await reduxStore.getStates("captured");
      const { source } = captured || {};
      if (source) {
        link.href = source;
      }

      link.download = "downloaded_screenshot.png";
    }

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => {
      setIsDownloading(false);
    }, 1000);
  };

  const onEditImage = (newSource: string) => {
    reduxStore.dispatch({
      type: "updateImage",
      payload: newSource,
    });

    setCaptured((pre) => ({ ...pre, source: newSource }));
  };

  const handleGetProjects = async () => {
    const res = await getProjectsScript();
    return res as any;
  };
  const handleGetCheckTags = async () => {
    const res = await getCheckTagsScript();
    return res as any;
  };

  const handleAddProject = async (body) => {
    const res = await createProjectScript(body);
    return res as any;
  };

  const handleAddTag = async (body) => {
    const res = await createTagScript(body);
    return res as any;
  };

  return {
    handleCopy,
    handleDownload,
    onEditImage,
    captured,
    captureType,
    discardCapture,
    handleSubmit,
    isSubmitting,
    handleGetProjects,
    handleGetCheckTags,
    handleAddProject,
    handleAddTag,
    isDownloading,
  };
};

export default useCaptured;
