// Extension File running when check modal is opened
import { Suspense, lazy } from 'react';
import { CustomButton } from '../../../components';
import useCaptured from '../../../hooks/use-captured';

// Lazy load heavy components
const CapturedImage = lazy(() => import('./image.captured'));
const CapturedVideo = lazy(() => import('./video.captured'));
const InstantPreview = lazy(() => import('./replay-captured'));

import DelIcon from '../../../assets/icons/del';

import style from './captured.module.scss';
import DotLoader from '../../../components/dot-loader';

const CapturedUI = () => {
  const { captureType, captured, discardCapture, handleSubmit, isSubmitting } =
    useCaptured();

  const onDeleteCheck = async () => {
    await discardCapture();
    window.close();
  };

  const onSubmit = async () => {
    await handleSubmit();
    window.close();
  };

  if (!captureType) return null;

  return (
    <div className={style.main} style={{ margin: '20px' }}>
      <Suspense
        fallback={
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '300px',
              width: '100%',
            }}
          >
            <DotLoader dotsColor="#e25e3e" />
          </div>
        }
      >
        {captureType === 'Screenshot' ? (
          <CapturedImage imageURL={captured.source} type={captured.type} />
        ) : captureType === 'Instant Replay' ? (
          <InstantPreview imageURL={captured?.preview} />
        ) : (
          <CapturedVideo />
        )}
      </Suspense>
      <div className={style.btnWrapper}>
        <CustomButton
          text={'Delete Check'}
          btnClass={style.btn}
          handleClick={onDeleteCheck}
          disabled={isSubmitting}
          startCompo={<DelIcon />}
        />

        <CustomButton
          text={'Create Check'}
          btnClass={style.generalBtn}
          handleClick={onSubmit}
          disabled={isSubmitting}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
};

export default CapturedUI;
