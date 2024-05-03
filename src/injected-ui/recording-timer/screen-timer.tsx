import React, { useEffect, useState } from "react";
import CountDown from "../../components/countdown";

const CountDownTimer = (props) => {
  useEffect(() => {
    setTimeout(() => {
      props.reset();
    }, 3000);
  }, []);

  return (
    <div className={"overlay-recorder"}>
      <CountDown delay={3 || 0} />
    </div>
  );
};

export default CountDownTimer;
