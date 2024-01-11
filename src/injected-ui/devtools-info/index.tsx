import React, { useEffect, useMemo, useState } from "react";
import { Tabs, ButtonCustom } from "../../components";

import style from "./style.module.scss";
import DownloadIcon from "../../assets/icons/download-icon";
import BugIcon from "../../assets/icons/bug-icon";
import ShareIcon from "../../assets/icons/share-icon";
import Consoles from "./consoles";
import Actions from "./actions";
import Networks from "./networks";
import {
  getConsolesByType,
  getMetaInfo,
  getNetworkRequestByType,
  getUserActions,
} from "../../common";
import { hashingNetworkData, mediaConvertor } from "../../utils/helper";
import { mediaTypes } from "../../constants";
import { createChecks } from "../../api/v1/myApi";

// type LoadingState = {
//   actions?: boolean;
//   consoles?: boolean;
//   devtools?: boolean;
// };

const DevtoolsInfo = ({ type, viewInfo, generalInfo }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [actions, setActions] = useState([]);
  const [consoles, setConsoles] = useState({});
  const [network, setNetwork] = useState({
    All: [],
    "Fetch/Xrh": [],
    JS: [],
    Css: [],
    Doc: [],
    Font: [],
    Img: [],
    WS: [],
    Other: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // setLoading(true);
        // #todo: here will be the function of getting the consoles
        const actionsData: any = await getUserActions("");
        const consolesData: any = await getConsolesByType("");
        const networkData: any = await getNetworkRequestByType("");

        actionsData.data && setActions(actionsData.data);
        consolesData.data && setConsoles(consolesData.data);
        if (networkData.data) {
          const networksRequest = hashingNetworkData(networkData.data);
          if (networksRequest["All"].length) {
            setNetwork(networksRequest);
          }
        }
      } catch (error) {
        // setLoading(false);
      } finally {
        // setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pages = useMemo(() => {
    return [
      {
        id: 0,
        tabTitle: "Console",
        content: <Consoles consoles={consoles} />,
      },
      {
        id: 1,
        tabTitle: "Network",
        content: <Networks network={network} />,
      },
      {
        id: 2,
        tabTitle: "Actions",
        content: <Actions actions={actions} />,
      },
    ];
  }, [actions, network, consoles]);

  const onSubmit = async () => {
    try {
      const metaInfo = await getMetaInfo();

      console.log({
        type,
        viewInfo,
        generalInfo,
        actions,
        consoles,
        network,
        metaInfo,
      });
      const body = {
        generalInfo: {
          browser: generalInfo.browserInfo,
          device: generalInfo.deviceInfo,
          country: generalInfo.geoLocation,
          networkSpeed: generalInfo.internetSpeedInfo,
          viewPortSize: generalInfo.screenDimension,
          url: generalInfo.url,
        },
        actions,
        consoles,
        network,
        tabs: viewInfo.tabs,
        metaInfo,
        mediaType: mediaTypes[type],
        mediaSource: await mediaConvertor(viewInfo, mediaTypes[type]),
      };
      const res: any = createChecks(body);
      if (res.headers.status === 200) {
        console.log("API Success ");
      } else {
        console.log("API Failed");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className={style.modalChild}>
      <div className={style.tabsDiv}>
        <Tabs
          searchMode={type !== "captureScreenShot"}
          pages={pages}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          customClass={undefined}
          customActive={undefined}
        />
      </div>
      <div className={style.btnDiv}>
        <DownloadIcon />
        {activeTab === 2 && <ShareIcon />}
        <ButtonCustom
          iconStart={<BugIcon />}
          text={"Report bug to Cross Check App  "}
          btnClass={style.strokeBtn}
          iconEnd={undefined}
          handleClick={undefined}
          type={undefined}
          className={undefined}
          isLoading={undefined}
          disabled={undefined}
          btnLoaderClass={undefined}
          form={undefined}
          width={undefined}
          showProgress={undefined}
          progress={undefined}
          startCompo={undefined}
        />
        {activeTab !== 2 && (
          <ButtonCustom
            text={"Create"}
            iconStart={undefined}
            iconEnd={undefined}
            handleClick={onSubmit}
            type={undefined}
            className={undefined}
            isLoading={undefined}
            btnClass={undefined}
            disabled={undefined}
            btnLoaderClass={undefined}
            form={undefined}
            width={undefined}
            showProgress={undefined}
            progress={undefined}
            startCompo={undefined}
          />
        )}
      </div>
    </div>
  );
};

export default DevtoolsInfo;
