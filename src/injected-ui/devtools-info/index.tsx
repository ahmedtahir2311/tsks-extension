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
  getNetworkRequestByType,
  getUserActions,
} from "../../common";
import { hashingNetworkData } from "../../utils/helper";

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
  }, [actions, consoles]);

  const onSubmit = async () => {
    // console.log(viewInfo, generalInfo, actions);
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
            handleClick={undefined}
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

//rawData
const console = [
  {
    time: "00:07",
    text: "Failed to load resource: the server responded with a status of 504 (Gateway Timeout)",
    type: "error",
  },
  {
    time: "00:07",
    text: "Failed to load resource: the server responded with a status of 504 (Gateway Timeout)",
    type: "error",
  },
  {
    time: "00:07",
    text: "Developers: Jam did not find any metadata on this page. Want to capture custom page metadata with every bug? Visit https://jam.dev/docs/product-features/dev-tools/jam.metadata",
    type: "warning",
  },
  {
    time: "00:07",
    text: "Failed to load resource: the server responded with a status of 504 (Gateway Timeout)",
    type: "error",
  },
  {
    time: "00:07",
    text: "Developers: Jam did not find any metadata on this page. Want to capture custom page metadata with every bug? Visit https://jam.dev/docs/product-features/dev-tools/jam.metadata",
    type: "warning",
  },
  {
    time: "00:07",
    text: "Developers: Jam did not find any metadata on this page. Want to capture custom page metadata with every bug? Visit https://jam.dev/docs/product-features/dev-tools/jam.metadata",
    type: "warning",
  },
];
const columns = [
  { id: "name", title: "Name" },
  { id: "status", title: "Status" },
  { id: "method", title: "Method" },
  { id: "type", title: "Type" },
  { id: "initiator", title: "Initiator" },
  { id: "size", title: "Size" },
];
const data = [
  {
    name: "JohnJohnJohn",
    status: 200,
    method: "New York",
    type: "type",
    initiator: "ininini",
    size: "29 KB",
  },
  {
    name: "Alice",
    status: 400,
    method: "San Francisco",

    type: "error",
    initiator: "ininini",
    size: "29 KB",
  },
  {
    name: "Bob",
    status: 200,
    method: "Chicago",
    type: "type",
    initiator: "ininini",
    size: "29 KB",
  },
  {
    name: "Bob",
    status: 200,
    method: "Chicago",
    type: "type",
    initiator: "ininini",
    size: "29 KB",
  },
  {
    name: "Bob",
    status: 200,
    method: "Chicago",
    type: "type",
    initiator: "ininini",
    size: "29 KB",
  },
  {
    name: "Bob",
    status: 200,
    method: "Chicago",
    type: "type",
    initiator: "ininini",
    size: "29 KB",
  },
  {
    name: "Bob",
    status: 200,
    method: "Chicago",
    type: "type",
    initiator: "ininini",
    size: "29 KB",
  },
];
