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
}

const DevtoolsInfo: React.FC<DevtoolsInfoProps> = ({
  type,
  viewInfo,
  generalInfo,
  editedImage,
  trimValues,
  setTrim,
  extensionData,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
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

  const onSubmit = async () => {
    try {
      setIsSubmitting(true);
      // Prepare data for submission based on type
      const body = {
        generalInfo: {
          browser: generalInfo?.browserInfo,
          device: generalInfo?.deviceInfo,
          country: generalInfo?.geoLocation,
          networkSpeed: generalInfo?.internetSpeedInfo,
          viewPortSize: generalInfo?.screenDimension,
          url: generalInfo?.url,
        },
        actions: type === "captureScreenShot" ? [] : actionData,
        consoles: type === "captureScreenShot" ? [] : Object.values(consoleData).flatMap((x) => x),
        network: type === "captureScreenShot" ? [] : networkData.All,
        tabs: viewInfo?.tabs || [],
        preview: viewInfo?.preview || "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg",
        mediaType: mediaTypes[type],
        mediaSource: Boolean(editedImage) ? editedImage : viewInfo?.data,
        startTime: trimValues?.length ? trimValues[0] : null,
        endTime: trimValues?.length ? trimValues[1] : null
      };

      // Make API call to check checks
      const { resp: { data } }: any = await checkChecks(body);
      setIsSubmitting(false);
      if (data && extensionData?.openInNewTab) window.open(data?.link, "_blank")
      onClose()
      setTrim([])
      return true;
    } catch (error) {
      console.error("Submit error:", error);
      setIsSubmitting(false);
      return false;
    }
  };

  return (
    <div className={style.modalChild}>
      <div className={style.tabsDiv}>
        <Tabs
          searchMode={type !== "Screenshot"}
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
              disabled={isSubmitting} // Disable button for screenshot type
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
