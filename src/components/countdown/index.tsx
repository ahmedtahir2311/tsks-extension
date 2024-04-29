import React, { useEffect, useState } from "react";

import style from "./style.module.scss";

const CountDown = ({ delay = 0 }) => {
  const [seconds, setSeconds] = useState(delay);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prevSeconds) => prevSeconds - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);
  return (
    <div className={style["timer-container"]}>
      <div className={style["timer-pulser"]}>
        <div className={style.pulse}></div>
      </div>
      <div className={style.timer}>
        <span className={style.seconds}>{seconds}</span>
      </div>
    </div>
  );
};

export default CountDown;
