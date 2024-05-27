import { useEffect, useState } from 'react';

import { getCountDownValue } from '../common';
import { reduxStore } from '../utils/redux-store.util';

const useCountDown = () => {
  const [countDown, setCountDown] = useState(-1);
  const [type, setType] = useState('');

  useEffect(() => {
    getState();
    getCurrentValue();

    function listenForCountDown(request) {
      if (request?.action === 'countDownChange')
        setCountDown(request?.countdownValue);
    }

    chrome.runtime.onMessage.addListener(listenForCountDown);
    () => chrome.runtime.onMessage.removeListener(listenForCountDown);
  }, []);

  const getCurrentValue = async () => {
    const seconds: any = await getCountDownValue();

    setCountDown(seconds.data);
  };

  const getState = async () => {
    const states = await reduxStore.getStates('');
    console.log(states, 'states');
    // setType(states.type);
  };

  return { countDown, type };
};

export default useCountDown;
