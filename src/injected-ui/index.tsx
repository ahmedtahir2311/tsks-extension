import { useEffect, useState } from "react";
import {
  Modal,
  Tabs,
  ButtonCustom,
  FilterTag,
  ResizableTable,
} from "../components";
import ConsoleText from "../components/console";
import { useInstantRecord } from "../hooks/useInstantRecord.hook";

import downloadIcon from "../assets/icons/download.svg";
import bugIcon from "../assets/icons/bug.svg";
import shareIcon from "../assets/icons/share.svg";

import style from "./injected.module.scss";
import GeneralInfo from "./general-info";

interface ModalState {
  isOpen: boolean;
  type: string;
  data?: any; // Optional property for data
}

function InjectedApp() {
  const [isModalOpen, setIsModalOpen] = useState<ModalState>({
    isOpen: false,
    type: "",
  });
  const [activeTab, setActiveTab] = useState(0);
  const [activeTag, setActiveTag] = useState(0);
  const [activeMultiTag, setActiveMultiTag] = useState(0);
  const { startRecording } = useInstantRecord();

  useEffect(() => {
    chrome.runtime?.onMessage?.addListener(function (
      request,
      sender,
      sendResponse
    ) {
      if (request.action === "captureScreenShot") {
        //#todo request has a data property init ,you will be needing type to specify which type of modals should be opened
        setIsModalOpen({
          isOpen: true,
          type: request.action,
          data: request.data,
        });
      } else if (request.action === "START_RECORDING") {
        // this function is going to initialize the Recording
        // startRecording();
        // console.log("Injection Successfully And Ask for Recordings");
      }
    });
  }, []);

  const tagsPages = [
    {
      id: 0,
      text: "Errors",
      type: "errors",
      count: 3,
      content: (
        <div>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {console?.map((ele, index) => (
              <ConsoleText data={ele} type={ele?.type} />
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 1,
      text: "Warnings",
      type: "warning",
      count: 3,
      content: (
        <div>
          <div>Warning</div>
        </div>
      ),
    },
    {
      id: 2,
      text: "Info",
      type: "info",
      count: 3,
      content: (
        <div>
          <div>Info</div>
        </div>
      ),
    },
  ];
  const multiTagsPages = [
    {
      id: 0,
      text: "All",
      content: <div>{/* <div>Errors</div> */}</div>,
    },
    {
      id: 1,
      text: "Fetch/XHR",
      content: <div>{/* <div>Warning</div> */}</div>,
    },
    {
      id: 2,
      text: "Doc",
      content: <div>{/* <div>Info</div> */}</div>,
    },
    {
      id: 3,
      text: "JS",
      content: <div>{/* <div>Info</div> */}</div>,
    },
    {
      id: 4,
      text: "CSS",
      content: <div>{/* <div>Info</div> */}</div>,
    },
    {
      id: 5,
      text: "Font",
      content: <div>{/* <div>Info</div> */}</div>,
    },
    {
      id: 6,
      text: "Img",
      content: <div>{/* <div>Info</div> */}</div>,
    },
    {
      id: 7,
      text: "Media",
      content: <div>{/* <div>Info</div> */}</div>,
    },
  ];
  const pages = [
    {
      id: 0,
      tabTitle: "Console",
      content: (
        <div>
          <div style={{ marginTop: "10px" }}>
            <FilterTag
              icons
              pages={tagsPages}
              activeTab={activeTag}
              setActiveTab={setActiveTag}
              multiMode={undefined}
            />
          </div>
        </div>
      ),
    },
    {
      id: 1,
      tabTitle: "Network",
      content: (
        <div>
          <div style={{ marginTop: "10px" }}>
            <FilterTag
              multiMode
              pages={multiTagsPages}
              activeTab={activeMultiTag}
              setActiveTab={setActiveMultiTag}
              icons={undefined}
            />
          </div>
          <div className={style.resizableTable}>
            <ResizableTable columns={columns} data={data} />
          </div>
        </div>
      ),
    },
    {
      id: 2,
      tabTitle: "Actions",
      content: (
        <div>
          <div>blue</div>
        </div>
      ),
    },
  ];

  return (
    <div className="crosscheck-root">
      {isModalOpen.isOpen && (
        <Modal
          isModalOpen={isModalOpen.isOpen}
          handleClose={() => setIsModalOpen({ isOpen: false, type: "" })}
        >
          {/* <div className={style.modalChild}>
            <div className={style.tabsDiv}>
              <Tabs
                searchMode
                pages={pages}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                customClass={undefined}
                customActive={undefined}
              />
            </div>
            <div className={style.btnDiv}>
              <img src={downloadIcon} />
              {activeTab === 2 && <img src={shareIcon} />}
              <ButtonCustom
                iconStart={bugIcon}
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
          </div> */}
        </Modal>
      )}
      {/* #todo: initialize Recording */}
      {/* <Recording /> */}
    </div>
  );
}

export default InjectedApp;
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
