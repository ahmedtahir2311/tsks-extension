import style from './captured.module.scss';

const CapturedImage = ({ imageURL }) => {
  return (
    <div className={style.main}>
      <p className={style.text}>Screenshot Captured</p>

      <div className={style.imgWrapper}>
        <img src={imageURL} alt="img" />
      </div>
    </div>
  );
};

export default CapturedImage;
