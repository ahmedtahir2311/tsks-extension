import { useEffect, useState } from "react";

import localStorage from "../../../utils/localstorage";
import useDeviceInfo from "../../../hooks/use-deviceInfo";

const GeneralInfo = () => {
  const [userDetails, setUserDetails] = useState<userProps>({
    _id: "",
    profilePicture: "",
    name: "",
  });

  const { deviceInfo } = useDeviceInfo();

  useEffect(() => {
    (async () => {
      const settings: any = await localStorage.get("settings");
      setUserDetails({
        _id: settings?.userId?._id,
        profilePicture: settings?.userId?.profilePicture,
        name: settings?.userId?.name,
      });
    })();
  }, []);

  const copyText = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {})
      .catch((err) => {
        console.error("Failed to copy text: ", err);
      });
  };

  return (
    <>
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
    </>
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
  networkSpeed: string;
};
