import { useEffect, useState } from "react";

import style from "./general.module.scss";
import { reduxStore } from "../../../utils/redux-store.util";

const GeneralInfo = () => {
  const [userDetails, setUserDetails] = useState<userProps>({
    _id: "",
    profilePicture: "",
    name: "",
  });
  const [deviceInfo, setDeviceInfo] = useState<deviceProps>({
    url: "",
    device: "",
    browser: "",
    viewPortSize: "",
    location: "",
  });

  useEffect(() => {
    (async () => {
      const states = await reduxStore.getStates("");

      const { deviceInfo, personalInfo } = states;

      setUserDetails(personalInfo);
      setDeviceInfo(deviceInfo);
    })();
  }, []);

  const copyText = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        console.log("Copied");
        // setIsCopied(true);
        // setTimeout(() => {
        //   setIsCopied(false);
        // }, 1000);
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
      });
  };

  return (
    <div className={style.generalDiv}>
      <div className={style.userInfo_container}>
        {userDetails?.profilePicture ? (
          <img
            src={userDetails?.profilePicture}
            alt=""
            className={style.logo2}
          />
        ) : (
          <span>{userDetails?.name?.charAt(0)?.toUpperCase()}</span>
        )}
        <p>{userDetails?.name}</p>
      </div>

      <h6>General Info</h6>
      <div className={style.generalInfo}>
        <div className={style.infoFlex}>
          <p className={style.innerP}>URL</p>
          <p
            className={style.textSm}
            style={{ cursor: "pointer" }}
            onClick={() => copyText(deviceInfo?.url)}
          >
            {deviceInfo?.url}
          </p>
        </div>

        <div className={style.infoFlex}>
          <p className={style.innerP}>Device</p>
          <p className={style.textSm}>{deviceInfo?.device}</p>
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Browser</p>
          <p className={style.textSm}>{deviceInfo?.browser}</p>
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>View-port Size</p>
          <p className={style.textSm}>{deviceInfo?.viewPortSize}</p>
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Country</p>
          <p className={style.textSm}>{deviceInfo?.location}</p>
        </div>
      </div>
    </div>
  );
};

export default GeneralInfo;

type userProps = {
  _id: string;
  profilePicture: string;
  name: string;
};
type deviceProps = {
  url: string;
  device: string;
  browser: string;
  viewPortSize: string;
  location: string;
};
