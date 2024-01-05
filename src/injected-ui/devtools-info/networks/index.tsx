import React, { useCallback, useEffect, useMemo, useState } from "react";
import NoDataIcon from "../../../assets/icons/no-data-icon";
import { FilterTag, ResizableTable } from "../../../components";

import style from "../style.module.scss";
import { getNetworkRequestByType } from "../../../common";

const Networks = () => {
  const [activeMultiTag, setActiveMultiTag] = useState(0);
  const [loading, setLoading] = useState(false);
  const [network, setNetwork] = useState({
    All: [],
    "Fetch/Xrh": [],
    JS: [],
    Css: [],
    Doc: [],
    Font: [],
    img: [],
    WS: [],
    Other: [],
  });

  const hashingNetworkData = useCallback((data) => {
    const networkRequests = {
      All: data,
      "Fetch/Xrh": data.filter(
        (x) => x.type === "xmlhttprequest" && x.method !== "OPTIONS"
      ),
      JS: data.filter((x) => x.type === "script"),
      Css: data.filter((x) => x.type === "stylesheet"),
      Doc: data.filter((x) => x.type === "document"),
      Font: data.filter((x) => x.type === "font"),
      Img: data.filter((x) => x.type === "image"),

      WS: data.filter((x) => x.type === "websocket"),
      Other: data.filter(
        (x) =>
          x.type === "other" ||
          x.method === "OPTIONS" ||
          ![
            "xmlhttprequest",
            "script",
            "stylesheet",
            "document",
            "font",
            "image",
            "websocket",
          ].includes(x.type)
      ),
    };
    console.log(networkRequests);
    setNetwork(networkRequests);
  }, []);
  const createTableData = useCallback((data) => {
    return (
      data?.map((x) => ({
        name: x.url ? x.url.split("/")[x.url.split("/").length - 1] : "-",
        status: x?.statusCode ? x?.statusCode : "-",
        method: x?.method ? x?.method : "-",
        type: x?.type ? x?.type : "-",
        initiator: x?.initiator ? x?.initiator : "-",
        size: "29 KB",
        item: x,
      })) || []
    );
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // #todo: here will be the function of getting the consoles
        const data: any = await getNetworkRequestByType("");

        if (data.data) {
          hashingNetworkData(data.data);
        }
      } catch (error) {
        console.error("Error fetching Consoles data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const multiTagsPages = useMemo(() => {
    return [
      {
        id: 0,
        text: "All",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["All"])}
            />
          </div>
        ),
      },
      {
        id: 1,
        text: "Fetch/XHR",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["Fetch/Xrh"])}
            />
          </div>
        ),
      },
      {
        id: 2,
        text: "Doc",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["Doc"])}
            />
          </div>
        ),
      },
      {
        id: 3,
        text: "JS",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["JS"])}
            />
          </div>
        ),
      },
      {
        id: 4,
        text: "CSS",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["CSS"])}
            />
          </div>
        ),
      },
      {
        id: 5,
        text: "Font",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["Font"])}
            />
          </div>
        ),
      },
      {
        id: 6,
        text: "Img",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["Img"])}
            />
          </div>
        ),
      },
      {
        id: 7,
        text: "WS",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["WS"])}
            />
          </div>
        ),
      },
      {
        id: 8,
        text: "Other",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network["Other"])}
            />
          </div>
        ),
      },
    ];
  }, [network]);

  return !network?.["All"].length ? (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {" "}
      <NoDataIcon />
    </div>
  ) : (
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
    </div>
  );
};

export default Networks;

const columns = [
  { id: "name", title: "Name" },
  { id: "status", title: "Status" },
  { id: "method", title: "Method" },
  { id: "type", title: "Type" },
  { id: "initiator", title: "Initiator" },
  { id: "size", title: "Size" },
];
