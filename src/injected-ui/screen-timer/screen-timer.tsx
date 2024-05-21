import { useEffect } from 'react';

import CountDown from '../../components/countdown';
import { screenshotAction } from '../../common';

function ScreenTimer(props) {
  useEffect(() => {
    if (props.fnProps.type) {
      screenshotAction({ ...props.fnProps });
    }
    if (props.delay) {
      setTimeout(() => {
        props.reset();
      }, props.delay * 1000);
    }
  }, []);

  if (props.delay === 0) {
    return <></>;
  }

  return (
    <div className={'overlay-screenTimer '}>
      <div className={'timer'}>
        <CountDown delay={props.delay || 0} />
      </div>
    </div>
  );
}

export default ScreenTimer;
