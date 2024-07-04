import { useState } from "react";

import { ImageEditor } from "../../components";

const CapturedScreenshot: any = ({ source, onEditImage }) => {
  return (
    <>
      {source && <ImageEditor base64Image={source} onEditImage={onEditImage} />}
    </>
  );
};

export default CapturedScreenshot;
