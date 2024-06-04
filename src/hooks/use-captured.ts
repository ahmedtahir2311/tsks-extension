import { useEffect, useMemo, useState } from "react";

import { reduxStore } from "../utils/redux-store.util";

import { createCheck } from "../common";
import { toast } from "react-toastify";

const useCaptured = () => {
  const [captured, setCaptured] = useState<any>({
    type: "",
    source: "",
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const getCapturedData = async () => {
      const state = await reduxStore.getStates("captured");
      setCaptured({ ...state });
    };

    getCapturedData();
  }, []);

  const captureType = useMemo(
    () =>
      [
        "visibleScreenshot",
        "fullPageScreenshot",
        "selectedAreaScreenshot",
      ].includes(captured.type)
        ? "Screenshot"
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
        console.error(res.data.error);
        toast.error(res.data.error.msg || res.data.error);
        setIsSubmitting(false);
        return false;
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error.message);
      return false;
    }
    setIsSubmitting(false);
  };

  const onTrimUpdate = async (start, end, duration) => {
    await reduxStore.dispatch({
      type: "setTrimValues",
      payload: { start, end, duration },
    });
  };

  return {
    captured,
    captureType,
    discardCapture,
    handleSubmit,
    isSubmitting,
    onTrimUpdate,
  };
};

export default useCaptured;
