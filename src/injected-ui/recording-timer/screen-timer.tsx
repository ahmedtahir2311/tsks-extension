import { useEffect, useMemo } from 'react';
import CountDown from '../../components/countdown';
import { reduxStore } from '../../utils/redux-store.util';

const CountDownTimer = () => {
  useMemo(() => {
    reduxStore.getStates('');
  }, []);

  return (
    <div className={'overlay-recorder'}>
      <CountDown />
    </div>
  );
};

export default CountDownTimer;
