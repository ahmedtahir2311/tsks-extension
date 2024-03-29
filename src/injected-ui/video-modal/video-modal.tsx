import { useState } from 'react';
import { Modal } from '../../components';
import { checkChecks, getAllDataFromModal } from '../../common';
import '../../assets/extension-main.css';
import { secondsToTimeFormat } from '../../utils/second-to-time-format';
import BasePlayer from '../../components/base-player';

function VideoUI(props) {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [trimValues, setTrimValues] = useState<number[]>();

  const onSubmit = async () => {
    try {
      const formattedTrimValues = secondsToTimeFormat(trimValues);
      setIsSubmitting(true);
      const generalInfo = await getAllDataFromModal();
      const body = {
        generalInfo: {
          country: generalInfo?.geoLocation,
          viewPortSize: generalInfo?.screenDimension,
        },
        preview: props?.preview,
        mediaType: 'Recording',
        mediaSource: props.data,
        ...(formattedTrimValues.length && {
          startTime: formattedTrimValues[0],
          endTime: formattedTrimValues[1],
        }),
      };

      // Make API call to check checks
      const {
        resp: { data },
      }: any = await checkChecks(body);
      setIsSubmitting(false);
      if (data && props?.extensionData?.openInNewTab)
        window.open(data?.link, '_blank');
      props.reset();
      return true;
    } catch (error) {
      console.error('Submit error:', error);
      setIsSubmitting(false);
      return false;
    }
  };

  return (
    <div className="crosscheck-modal" style={{ position: 'relative' }}>
      <Modal
        isModalOpen={true}
        handleClose={props.reset}
        handleCreate={onSubmit}
        isSubmitting={isSubmitting}
      >
        <div style={{ flex: 1 }}>
          <BasePlayer
            type="video"
            onTrimChange={(vals: []) => setTrimValues(vals)}
            source={props.data}
          />
        </div>
      </Modal>
    </div>
  );
}

export default VideoUI;
