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
import SubmitCheck from "../../components/submit-check";

// Define prop types
interface DevtoolsInfoProps {
  type: string;
  viewInfo: any;
  generalInfo: any;
  editedImage: string;
  trimValues: number[];
  setTrim: (values: number[]) => void;
  extensionData: any;
  onClose: () => void
  setIsLoading: (val: boolean) => void
}

const DevtoolsInfo: React.FC<DevtoolsInfoProps> = ({
  type,
  viewInfo,
  generalInfo,
  editedImage,
  trimValues,
  setTrim,
  extensionData,
  onClose,
  setIsLoading
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [actions, setActions] = useState<any[]>([]);
  const [consoles, setConsoles] = useState<any>({});
  const [network, setNetwork] = useState<any>({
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

  // Memoize data based on import mode and type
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
        content: <Consoles consoles={type === "captureScreenShot" ? [] : consoleData} />,
      },
      {
        id: 1,
        tabTitle: "Network",
        content: <Networks network={type === "captureScreenShot" ? [] : networkData} />,
      },
      {
        id: 2,
        tabTitle: "Actions",
        content: <Actions actions={type === "captureScreenShot" ? [] : actionData} />,
      },
    ];
  }, [consoleData, networkData, actionData, type]);



  return (
    <div className={style.modalChild}>
      <div className={style.tabsDiv}>
        <Tabs
          searchMode={type !== "Screenshot"}
          pages={pages}
          activeTab={activeTab}
          setActiveTab={setActiveTab}

        />
      </div>

      {activeTab === 2 && <ShareIcon />}
      <SubmitCheck
        setIsLoading={setIsLoading}
        type={type}
        generalInfo={generalInfo}
        actionData={actionData}
        consoleData={consoleData}
        networkData={networkData}
        viewInfo={viewInfo}
        editedImage={editedImage}
        trimValues={trimValues}
        extensionData={extensionData}
        onClose={onClose}
        setTrim={setTrim}
      />
    </div>
  );
};

export default DevtoolsInfo;
