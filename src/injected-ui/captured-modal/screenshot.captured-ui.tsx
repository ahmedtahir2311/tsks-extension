import { ImageEditor } from "../../components";

const CapturedScreenshot: any = ({ source, onEditImage }) => {
  return (
    <>
      {source && <ImageEditor base64Image={source} />}
    </>
  );
};

export default CapturedScreenshot;
