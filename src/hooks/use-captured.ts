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
    const getCapturedData = async () => {
      const state = await reduxStore.getStates("captured");
      console.log("🎬 [useCaptured] Getting captured data:", state);
      setCaptured({ ...state });
    };

    getCapturedData();

    // Poll for captured data changes every 500ms when modal is open
    const pollInterval = setInterval(async () => {
      const state = await reduxStore.getStates("captured");
      
      // Only log when there's a change or first time
      if (!captured.source && state?.source) {
        console.log("🔍 [useCaptured] First time getting captured data:", {
          hasState: !!state,
          hasSource: !!state?.source,
          sourceLength: state?.source?.length,
          sourceType: typeof state?.source,
          sourceStart: state?.source?.substring(0, 50)
        });
      }
      
      if (state && state.source && state.source !== captured.source) {
        console.log("🔄 [useCaptured] Captured data changed, updating:", {
          oldSource: captured?.source?.substring(0, 50),
          newSource: state.source.substring(0, 50),
          newSourceLength: state.source.length
        });
        setCaptured({ ...state });
      }
    }, 500);

    return () => {
      clearInterval(pollInterval);
    };
  }, [captured.source]);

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
    isDownloading
  };
};

export default useCaptured;
