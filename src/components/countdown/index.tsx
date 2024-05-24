import { useEffect, useState } from 'react';
// import useCountDown from '../../hooks/use-count-down';
import { reduxStore } from '../../utils/redux-store.util';
import { STORE_CAPTURING_STATE } from '../../store/actions';

const CountDown = ({ delay = 0 }) => {
  // const countDown = useCountDown();

  const [seconds, setSeconds] = useState(delay);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prevSeconds) => {
        reduxStore.dispatch({
          type: STORE_CAPTURING_STATE,
          payload: {
            delay: prevSeconds - 1,
          },
        });
        return prevSeconds - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={'timer-container'}>
      <div className={'timer-pulser'}>
        <div className={'pulse'}></div>
      </div>
      <div className={'timer'}>
        <span className={'seconds'}>
          {
            seconds
            // countDown
          }
        </span>
      </div>
    </div>
  );
};

export default CountDown;
