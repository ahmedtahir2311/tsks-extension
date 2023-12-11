import React, { useEffect, useState } from "react";

import { EllipsisText } from "../../components";
import { formatDate } from "../../utils/formated-date";
import { getAllDataFromModal } from "../../common";

import style from "./generalInfo.module.scss";

const GeneralInfo = () => {
  const [generalInfo, setGeneralInfo] = useState({
    deviceInfo: "",
    browserInfo: "",
    url: "",
    screenDimension: "",
    geoLocation: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getAllDataFromModal();
        setGeneralInfo(data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className={style.generalDiv}>
      <h6>General Info</h6>
      <div className={style.generalInfo}>
        <div className={style.infoFlex}>
          <p className={style.innerP}>URL</p>
          <EllipsisText
            backClass={style.textSm}
            text={
              "https://www.app-dev.crosscheck.cloud/projects/6524ee22cf185c1fef8026ff?active=3"
            }
            maxWords={40}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Timestamp</p>
          <EllipsisText
            backClass={style.textSm}
            text={formatDate(new Date())}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Device</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfo?.deviceInfo}
            maxWords={50}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Browser</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfo?.browserInfo}
            maxWords={50}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>View-port Size</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfo?.screenDimension}
            maxWords={50}
          />
        </div>
        <div className={style.infoFlex}>
          <p className={style.innerP}>Country</p>
          <EllipsisText
            backClass={style.textSm}
            text={generalInfo?.geoLocation}
            maxWords={50}
          />
        </div>
      </div>
    </div>
  );
};

export default GeneralInfo;
