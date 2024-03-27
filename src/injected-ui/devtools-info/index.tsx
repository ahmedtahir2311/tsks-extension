import React, { useEffect, useMemo, useState } from "react";
import { Tabs, ButtonCustom, TextField } from "../../components";
import style from "./style.module.scss";
import ShareIcon from "../../assets/icons/share-icon";
import Consoles from "./consoles";
import Actions from "./actions";
import Networks from "./networks";
import {
  getConsolesByType,
  getNetworkRequestByType,
  getUserActions,
} from "../../common";
import { hashingNetworkData } from "../../utils/helper";
import { ModeEnum } from "../../enums/ModeEnums.enum";
import { TestConsoleLogs } from "../../utils/test-data/console-logs-data";
import { TestNetworkLogs } from "../../utils/test-data/network-logs-data";
import { TestActionLogs } from "../../utils/test-data/test-actions";
import SubmitCheck from "../../components/submit-check";
import SearchIcon from "../../assets/icons/serach-icon";
import { useSearch } from "../../hooks/use-search.hook";

interface DevtoolsInfoProps {
  type: string;
  viewInfo: any;
  generalInfo: any;
  editedImage: string;
  trimValues: number[];
  setTrim: (values: number[]) => void;
  extensionData: any;
  onClose: () => void;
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
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [actions, setActions] = useState<any[]>([]);
  const [consoles, setConsoles] = useState<any>({});
  const [network, setNetwork] = useState<any>({
    All: [],
    'Fetch/Xrh': [],
    JS: [],
    Css: [],
    Doc: [],
    Font: [],
    Img: [],
    WS: [],
    Other: [],
  });

  const tabData = useMemo(() => {
    if (import.meta.env.MODE === ModeEnum.INJECTED_UI) {
      return [TestConsoleLogs, TestNetworkLogs, TestActionLogs];
    } else {
      return [consoles, network, actions];
    }
  }, [consoles, network, actions]);

  const { searchTerm, handleSearch, filteredData } = useSearch(tabData[activeTab]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const actionsData: any = await getUserActions('');
        const consolesData: any = await getConsolesByType('');
        const networkData: any = await getNetworkRequestByType('');

        console.log("console data", consolesData)
        console.log("network data", networkData)
        console.log("action data", actionsData)
        setActions(actionsData?.data || []);
        setConsoles(JSON.parse(consolesData.data) || {});
        if (networkData?.data) {
          const networksRequest = hashingNetworkData(networkData.data);
          if (networksRequest['All'].length) {
            setNetwork(networksRequest);
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);
  const pages = useMemo(() => [
    {
      id: 0,
      tabTitle: 'Console',
      content: <Consoles consoles={type === 'captureScreenShot' ? [] : filteredData} />,
    },
    {
      id: 1,
      tabTitle: 'Network',
      content: <Networks network={type === 'captureScreenShot' ? [] : filteredData} />,
    },
    {
      id: 2,
      tabTitle: 'Actions',
      content: <Actions actions={type === 'captureScreenShot' ? [] : filteredData} />,
    },
  ], [type, filteredData]);

  return (
    <div className={style.modalChild}>
      <div className={style.tabsDiv}>
        <Tabs
          searchTerm={searchTerm}
          setSearchTerm={handleSearch}
          searchMode={type !== 'Screenshot'}
          pages={pages}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>
      {activeTab === 2 && <ShareIcon />}
      <SubmitCheck
        type={type}
        generalInfo={generalInfo}
        actionData={actions}
        consoleData={consoles}
        networkData={network}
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
