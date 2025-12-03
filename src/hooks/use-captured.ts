import { useEffect, useMemo, useState } from 'react';

import { reduxStore } from '../utils/redux-store.util';

import {
  createCheck,
  getCheckTagsScript,
  getProjectsScript,
  createProjectScript,
  createTagScript,
} from '../common';
import { toast } from 'react-toastify';
import { indexedDBService } from '../background/services/indexeddb';
import localstorage from '../utils/localstorage';

const useCaptured = () => {
  const [captured, setCaptured] = useState<any>({
    type: '',
    source: '',
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  useEffect(() => {
    const getCapturedData = async () => {
      const state = await reduxStore.getStates('captured');
      setCaptured({ ...state });
    };

    getCapturedData();
  }, []);

    useEffect(() => {
    chrome.storage.local.set({ isSubmitting });
  }, [isSubmitting]);
  
  const captureType = useMemo(() => {
    if (!captured.type) {
      return null;
    }

    if (
      [
        'visibleScreenshot',
        'fullPageScreenshot',
        'selectedAreaScreenshot',
      ].includes(captured.type)
    ) {
      return 'Screenshot';
    }

    if (captured.type === 'instantReplay') {
      return 'Instant Replay';
    }

    return 'Recording';
  }, [captured.type]);

  const discardCapture = async () => {
    await reduxStore.dispatch({ type: 'discardRecording' });
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Make API call to check checks
      const res: any = await createCheck();

      if (res.data.msg) {
        toast.success(res.data.msg);
        setIsSubmitting(false);
        return true;
      } else if (res.data.error) {
        console.error(res?.data?.error);
        toast.error(res?.data?.error?.msg || res?.data?.error);
        setIsSubmitting(false);
        return false;
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error?.message);
      return false;
    }
    setIsSubmitting(false);
  };

  const handleCopy = async () => {
    if (captureType === 'Screenshot') {
      if (!navigator.clipboard || !window.ClipboardItem) {
        return;
      }

      try {
        const response = await fetch(captured.source);
        const blob = await response.blob();
        await navigator.clipboard.write([
          new ClipboardItem({
            [blob.type]: blob,
          }),
        ]);
      } catch (error) {
        console.error('Failed to copy image:', error);
      }
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    const link = document.createElement('a');

    if (captureType === 'Recording') {
      try {
        const chunks = await indexedDBService.getAllChunks();

        if (!chunks || chunks.length === 0) {
          throw new Error('No video chunks found in IndexedDB');
        }
        const blob = new Blob(chunks, { type: 'video/mp4' });
        const blobUrl = URL.createObjectURL(blob);

        link.href = blobUrl;
        link.download = 'downloaded_video.mp4';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
          setIsDownloading(false);
        }, 100);
      } catch (error) {
        console.error('Failed to download video:', error);
        toast.error('Failed to download video');
        setIsDownloading(false);
      }
    } else if (captureType === 'Screenshot') {
      const captured = await reduxStore.getStates('captured');
      const { source } = captured || {};
      if (source) {
        link.href = source;
      }

      link.download = 'downloaded_screenshot.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => {
        setIsDownloading(false);
      }, 1000);
    }
  };

  const onEditImage = (newSource: string) => {
    reduxStore.dispatch({
      type: 'updateImage',
      payload: newSource,
    });

    setCaptured((pre) => ({ ...pre, source: newSource }));
  };

  const handleGetProjects = async () => {
    const res = await getProjectsScript();
    return res as any;
  };
  const handleGetCheckTags = async () => {
    const res = await getCheckTagsScript();
    return res as any;
  };

  const handleAddProject = async (body) => {
    const res = await createProjectScript(body);
    return res as any;
  };

  const handleAddTag = async (body) => {
    const res = await createTagScript(body);
    return res as any;
  };

  return {
    handleCopy,
    handleDownload,
    onEditImage,
    captured,
    captureType,
    discardCapture,
    handleSubmit,
    isSubmitting,
    handleGetProjects,
    handleGetCheckTags,
    handleAddProject,
    handleAddTag,
    isDownloading,
  };
};

export default useCaptured;
