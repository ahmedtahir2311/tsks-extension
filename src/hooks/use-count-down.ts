import { useEffect, useState } from 'react';

import { getCountDownValue } from '../common';

const useCountDown = () => {
  const [countDown, setCountDown] = useState(0);

  useEffect(() => {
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

  return countDown;
};

export default useCountDown;
