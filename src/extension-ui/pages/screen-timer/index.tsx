import { useEffect, useState } from "react";
import style from "./screen-timer.module.scss";
import { reduxStore } from "../../../utils/redux-store";
import { STORE_DELAY } from "../../../store/actions";
import { showRedirectionPage } from "../../../common";

function ScreenTimer() {
  const [seconds, setSeconds] = useState(-1);

  useEffect(() => {
    (async () => {
      const seconds = await reduxStore.get("delay");
      if (seconds) {
        setSeconds(seconds);
      }
    })();

    const interval = setInterval(() => {
      setSeconds((prevSeconds) => {
        if (prevSeconds > 0) {
          reduxStore.set({ type: STORE_DELAY, payload: prevSeconds - 1 });
          return prevSeconds - 1;
        } else {
          clearInterval(interval); // Stop the timer when seconds reach zero
          return prevSeconds;
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (seconds === 0) {
    (async () => {
      // await reduxStore.set({ type: STORE_DELAY, payload: seconds });
      await showRedirectionPage();
    })();
  }

  return (
    <div className={style.overlay}>
      <div className={style.circle}>
        <p>{seconds}</p>
      </div>
    </div>
  );
}

export default ScreenTimer;
