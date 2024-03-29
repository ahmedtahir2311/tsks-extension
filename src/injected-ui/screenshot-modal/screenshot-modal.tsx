import { useEffect, useState } from 'react';
import { ImageEditor, Modal } from '../../components';
import { checkChecks, getAllDataFromModal } from '../../common';
import '../../assets/extension-main.css';
import { GeneralInfoType } from '../../types/general-info';

function ScreenshotUI(props) {
  const [generalInfo, setGeneralInfo] = useState<GeneralInfoType>();
  const [editedImage, setEditedImage] = useState<string>(props.data);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllDataFromModal();
        setGeneralInfo(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const onSubmit = async () => {
    try {
      setIsSubmitting(true);
      const body = {
        generalInfo: {
          country: generalInfo?.geoLocation,
          viewPortSize: generalInfo?.screenDimension,
        },
        mediaType: 'Screenshot',
        mediaSource: editedImage,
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
        <ImageEditor base64Image={props.data} onSave={setEditedImage} />
      </Modal>
    </div>
  );
}

export default ScreenshotUI;
