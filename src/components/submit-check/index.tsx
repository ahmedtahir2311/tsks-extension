import React, { useState } from 'react';
import ButtonCustom from '../button-custom';
import { checkChecks } from '../../common';
import { mediaTypes } from '../../constants';
import style from './submit-check.module.scss';
import { GeneralInfoType } from '../../types/general-info';
import { ExtensionSettingsTypes } from '../../types/extension-data-types';
// import DownloadIcon from '../../assets/icons/download-icon';
import { secondsToTimeFormat } from '../../utils/second-to-time-format';

interface SubmitCheckProps {
  type: string;
  generalInfo: GeneralInfoType;
  actionData?: any[];
  consoleData?: any;
  networkData?: any;
  viewInfo: {
    tabs?: any[];
    preview?: string;
    data?: string;
  };
  editedImage: string;
  trimValues: number[];
  extensionData: ExtensionSettingsTypes;
  onClose: () => void;
  setTrim: (values: number[]) => void;
}

const SubmitCheck = ({
  type,
  generalInfo,
  viewInfo,
  editedImage,
  trimValues,
  extensionData,
  onClose,
  setTrim,
}: SubmitCheckProps) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const onSubmit = async () => {
    const formattedTrimValues = secondsToTimeFormat(trimValues);
    try {
      setIsSubmitting(true);
      const body = {
        generalInfo: {
          country: generalInfo?.geoLocation,
          viewPortSize: generalInfo?.screenDimension,
        },
        preview:
          viewInfo?.preview || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg',
        mediaType: mediaTypes[type],
        mediaSource: Boolean(editedImage) ? editedImage : viewInfo?.data,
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
      if (data && extensionData?.openInNewTab)
        window.open(data?.link, '_blank');
      onClose();
      setTrim([]);
      return true;
    } catch (error) {
      console.error('Submit error:', error);
      setIsSubmitting(false);
      return false;
    }
  };

  return (
    <div
      className={style.btnDiv}
      style={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
      }}
    >
      <div
        onMouseOver={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* <DownloadIcon isActive={isHovering} /> */}
      </div>
      <div className={style.innerBtn}>
        <ButtonCustom
          text={'Create'}
          handleClick={onSubmit}
          disabled={isSubmitting}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
};

export default SubmitCheck;
