import { useEffect, useState } from 'react';
import style from './screen-timer.module.scss';

function ScreenTimer({ extensionData }) {
  const [seconds, setSeconds] = useState(3);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((seconds) => seconds - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (seconds === 0) {
    console.log('ScreenTimer: Time is up!', extensionData);
  }

  return (
    <div className={style.overlay}>
      <div className={style.circle}>
        <p>{JSON.stringify(extensionData)}</p>
      </div>
    </div>
  );
}

export default ScreenTimer;
