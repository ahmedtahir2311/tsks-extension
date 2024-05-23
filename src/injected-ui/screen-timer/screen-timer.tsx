import { useEffect } from 'react';

import CountDown from '../../components/countdown';
import { captureFullPageScreenshot, captureScreenShot } from '../../common';

function ScreenTimer(props) {
  useEffect(() => {
    if (props.fnProps.type) {
      if (props.fnProps.type === 'captureScreenShot') {
        captureScreenShot({ ...props.fnProps });
      } else if (props.fnProps.type === 'captureFullPageScreenshot') {
        captureFullPageScreenshot({ ...props.fnProps });
      }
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
