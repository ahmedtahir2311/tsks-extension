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
  checkChecks,
  getNetworkRequestByType,
  getUserActions,
} from "../../common";
import { hashingNetworkData, mediaConvertor } from "../../utils/helper";
import { mediaTypes } from "../../constants";
import { ModeEnum } from "../../enums/ModeEnums.enum";
import { TestConsoleLogs } from "../../utils/test-data/console-logs-data";
import { TestNetworkLogs } from "../../utils/test-data/network-logs-data";

const DevtoolsInfo = ({ type, viewInfo, generalInfo, editedImage }) => {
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const actionsData: any = await getUserActions("");
        const consolesData: any = await getConsolesByType("");
        const networkData: any = await getNetworkRequestByType("");

        setActions(actionsData?.data || []);
        setConsoles(JSON.parse(consolesData?.data) || {});
        if (networkData?.data) {
          const networksRequest = hashingNetworkData(networkData.data);
          if (networksRequest["All"].length) {
            setNetwork(networksRequest);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const consoleData = useMemo(() => {
    return Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI)
      ? TestConsoleLogs
      : consoles;
  }, [consoles]);

  const networkData = useMemo(() => {
    return Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI)
      ? TestNetworkLogs
      : network;
  }, [network]);

  const actionData = useMemo(() => {
    return Boolean(import.meta.env.MODE === ModeEnum.INJECTED_UI)
      ? []
      : actions;
  }, [actions]);

  const pages = useMemo(() => {
    return [
      {
        id: 0,
        tabTitle: "Console",
        content: <Consoles consoles={consoleData} />,
      },
      {
        id: 1,
        tabTitle: "Network",
        content: <Networks network={networkData} />,
      },
      {
        id: 2,
        tabTitle: "Actions",
        content: <Actions actions={actionData} />,
      },
    ];
  }, [consoleData, networkData, actionData]);

  const onSubmit = async () => {
    console.log("enter", type)
    try {
      const body = {
        generalInfo: {
          browser: generalInfo?.browserInfo,
          device: generalInfo?.deviceInfo,
          country: generalInfo?.geoLocation,
          networkSpeed: generalInfo?.internetSpeedInfo,
          viewPortSize: generalInfo?.screenDimension,
          url: generalInfo?.url,
        },
        actions: actionData,
        consoles: Object.values(consoleData).flatMap((x) => x),
        network: networkData.All,
        tabs: viewInfo?.tabs || [],
        preview: viewInfo?.preview || null,
        mediaType: mediaTypes[type],
        mediaSource: await mediaConvertor(Boolean(editedImage) ? editedImage : viewInfo?.data, mediaTypes[type]),
      };
      console.log("Submit body:", body);

      const res = await checkChecks(body);
      console.log("Submit response:", res);

      return true;
    } catch (error) {
      console.error("Submit error:", error);
      return false;
    }
  };


  useEffect(() => {
    console.log("editedImage", editedImage)
    console.log("original", viewInfo?.data)
  }, [editedImage])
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
          setActiveGeneralTab={undefined}
          setOpenGeneralInfo={undefined}
          cross={undefined}
          backBg={undefined}
          backBorder={undefined}

        />
      </div>
      <div className={style.btnDiv}>
        <DownloadIcon />
        {activeTab === 2 && <ShareIcon />}
        <div className={style.innerBtn}>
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
    </div>
  );
};

export default DevtoolsInfo;
