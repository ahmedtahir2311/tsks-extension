// Extension File running when check modal is opened
import { CustomButton } from "../../../components";
import CapturedImage from "./image.captured";
import CapturedVideo from "./video.captured";
import InstantPreview from "./replay-captured";
import useCaptured from "../../../hooks/use-captured";

import DelIcon from "../../../assets/icons/del";

import style from "./captured.module.scss";

const CapturedUI = () => {
  const {
    captureType,
    captured,
    discardCapture,
    handleSubmit,
    isSubmitting,
  } = useCaptured();
  console.log("captured", captured);

  const onDeleteCheck = async () => {
    await discardCapture();
    window.close();
  };

  const onSubmit = async () => {
    await handleSubmit();
    window.close();
  };


  if (!captureType) return null;

  return (
    <div className={style.main} style={{ margin: "20px" }}>
      {captureType === "Screenshot" ? (
        <CapturedImage imageURL={captured.source} type={captured.type}  />
      ) : captureType === "Instant Replay" ? (
        <InstantPreview imageURL={captured?.preview} />
      ) : (
        <CapturedVideo videoURL={captured.source} />
      )}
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
          handleClick={onSubmit}
          disabled={isSubmitting}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
};

export default CapturedUI;
