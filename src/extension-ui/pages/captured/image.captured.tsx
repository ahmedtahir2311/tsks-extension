import style from "./captured.module.scss";

const CapturedImage = ({ imageURL, type }) => {
  return (
    <div className={style.main}>
      <p className={style.text}>Screenshot Captured</p>

      <div className={style.imgWrapper}>
        <img
          className={type === "fullPageScreenshot" ? style.img2 : ""}
          src={imageURL}
          alt="img"
        />
      </div>
    </div>
  );
};

export default CapturedImage;
