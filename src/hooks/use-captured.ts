import { useEffect, useMemo, useState } from 'react';

import { reduxStore } from '../utils/redux-store.util';

import { createCheck } from '../common';

const useCaptured = () => {
  const [captured, setCaptured] = useState<any>({
    type: '',
    source: '',
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const getCapturedData = async () => {
      const state = await reduxStore.getStates('captured');
      setCaptured({ ...state });
    };

    getCapturedData();
  }, []);

  const captureType = useMemo(
    () =>
      [
        'visibleScreenshot',
        'fullPageScreenshot',
        'selectedAreaScreenshot',
      ].includes(captured.type)
        ? 'Screenshot'
        : 'Recording',
    [captured.type]
  );

  const discardCapture = async () => {
    await reduxStore.dispatch({ type: 'discardCaptureData' });
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Make API call to check checks
      await createCheck();
    } catch (error) {
      console.error('Submit error:', error);
    }
    setIsSubmitting(false);
  };

  return { captured, captureType, discardCapture, handleSubmit, isSubmitting };
};

export default useCaptured;
