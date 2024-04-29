import React, { useEffect, useState } from "react";

import style from "./screen-timer.module.scss";

const CountDown = (props) => {
  const [seconds, setSeconds] = useState(3);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prevSeconds) => {
        return prevSeconds - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (seconds === 0) {
    props.reset();
  }
  return (
    <div className={style.overlay}>
      <div className={style["timer-container"]}>
        <div className={style["timer-pulser"]}>
          <div className={style.pulse}></div>
        </div>
        <div className={style.timer}>
          <span className={style.seconds}>{seconds}</span>
        </div>
      </div>
    </div>
  );
};

export default CountDown;
