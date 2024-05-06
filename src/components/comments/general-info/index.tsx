import { useEffect, useState } from "react";

import { reduxStore } from "../../../utils/redux-store.util";
import { checkForDeviceInfo } from "../../../utils/helper";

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
    networkSpeed: "",
  });

  useEffect(() => {
    (async () => {
      const states = await reduxStore.getStates("");

      const { deviceInfo, personalInfo } = states;

      const deviceInfoNew = await checkForDeviceInfo(deviceInfo);

      setUserDetails(personalInfo);
      console.log({ deviceInfoNew });
      setDeviceInfo(deviceInfoNew);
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
    <div>
      <div className={"generalDiv"}>
        <div className={"userInfo_container"}>
          {userDetails?.profilePicture ? (
            <img src={userDetails?.profilePicture} alt="" className={"logo2"} />
          ) : (
            <span>{userDetails?.name?.charAt(0)?.toUpperCase()}</span>
          )}
          <p>{userDetails?.name}</p>
        </div>

        <h6>General Info</h6>
        <div className={"generalInfo"}>
          <div className={"infoFlex"}>
            <p className={"innerP"}>URL</p>
            <p
              className={"textSm"}
              style={{ cursor: "pointer" }}
              onClick={() => copyText(deviceInfo?.url)}
            >
              {deviceInfo?.url}
            </p>
          </div>

          <div className={"infoFlex"}>
            <p className={"innerP"}>Device</p>
            <p className={"textSm"}>{deviceInfo?.device}</p>
          </div>
          <div className={"infoFlex"}>
            <p className={"innerP"}>Browser</p>
            <p className={"textSm"}>{deviceInfo?.browser}</p>
          </div>
          <div className={"infoFlex"}>
            <p className={"innerP"}>Network Speed</p>
            <p className={"textSm"}>{deviceInfo?.networkSpeed}</p>
          </div>
          <div className={"infoFlex"}>
            <p className={"innerP"}>View-port Size</p>
            <p className={"textSm"}>{deviceInfo?.viewPortSize}</p>
          </div>
          <div className={"infoFlex"}>
            <p className={"innerP"}>Country</p>
            <p className={"textSm"}>{deviceInfo?.location}</p>
          </div>
        </div>
      </div>
      <div className={"separator"} />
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
  networkSpeed: string;
};
