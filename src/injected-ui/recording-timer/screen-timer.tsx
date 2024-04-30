import React, { useEffect, useState } from "react";
import CountDown from "../../components/countdown";

import style from "./screen-timer.module.scss";

const CountDownTimer = (props) => {
  useEffect(() => {
    setTimeout(() => {
      props.reset();
    }, 3000);
  }, []);

  return (
    <div className={style.overlay}>
      <CountDown delay={3 || 0} />
    </div>
  );
};

export default CountDownTimer;
