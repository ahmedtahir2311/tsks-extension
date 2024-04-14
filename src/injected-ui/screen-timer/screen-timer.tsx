import { useEffect, useState } from 'react';
import style from './screen-timer.module.scss';

function ScreenTimer(props) {
  const [seconds, setSeconds] = useState(3);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((seconds) => seconds - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (seconds === 0) {
    props.reset();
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
