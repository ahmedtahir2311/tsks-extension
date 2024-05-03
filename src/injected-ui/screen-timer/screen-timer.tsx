import { useEffect, useState } from "react";

import CountDown from "../../components/countdown";
import { screenshotAction } from "../../common";

import style from "./screen-timer.module.scss";

function ScreenTimer(props) {
  useEffect(() => {
    if (props.fnProps.type) {
      screenshotAction({ ...props.fnProps });
    }
    setTimeout(() => {
      props.reset();
    }, props.delay * 1000);
  }, []);

  return (
    <div className={"overlay-screenTimer "}>
      <div className={"timer"}>
        <CountDown delay={props.delay || 0} />
      </div>
    </div>
  );
}

export default ScreenTimer;
