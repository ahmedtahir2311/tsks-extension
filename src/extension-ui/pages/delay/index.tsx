import useCountDown from '../../../hooks/use-count-down';

import style from './delay.module.scss';

const DelayUI = () => {
  const countDown = useCountDown();

  return (
    <div className={style.main}>
      <p className={style.text}>Recording will start in</p>
      <div className={style.timerDiv}>
        <p className={style.timer}>{`${countDown} Sec`}</p>
      </div>
    </div>
  );
};

export default DelayUI;
