import useCountDown from "../../../hooks/use-count-down";

import style from "./delay.module.scss";

const DelayUI = () => {
  const { countDown, type } = useCountDown();

  if (countDown === 0) {
    window.close();
    return null;
  }

  return (
    <div className={style.main} style={{ margin: "20px" }}>
      <p className={style.text}>
        {type === "screenshot"
          ? "Screenshot will be Captured in"
          : "Recording will start in"}
      </p>
      <div className={style.timerDiv}>
        <p className={style.timer}>{`
        ${countDown} Sec`}</p>
      </div>
    </div>
  );
};

export default DelayUI;
