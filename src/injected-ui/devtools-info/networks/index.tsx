import React, { useCallback, useEffect, useMemo, useState } from "react";
import NoDataIcon from "../../../assets/icons/no-data-icon";
import { FilterTag, ResizableTable } from "../../../components";

import style from "../style.module.scss";
import { getNetworkRequestByType } from "../../../common";

const Networks = ({ network }) => {
  const [activeMultiTag, setActiveMultiTag] = useState(0);
  const [loading, setLoading] = useState(false);

  const createTableData = useCallback((data, type) => {
   const go = data.filter(d => d?.type === type)
   console.log(go, "kdlsdjslkjdlk")
    return (
      
      go?.map((x) => ({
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

  const multiTagsPages = useMemo(() => {
    return [
      {
        id: 0,
        text: "All",
        content: (
          <div className={style.resizableTable}>
            <ResizableTable
              columns={columns}
              data={createTableData(network, 'All')}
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
              data={createTableData(network, "Fetch/Xrh")}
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
              data={createTableData(network, "Doc")}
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
              data={createTableData(network, "js")}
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
              data={createTableData(network, "CSS")}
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
              data={createTableData(network, "Font")}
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
              data={createTableData(network, "image")}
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
              data={createTableData(network , "Ws")}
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
              data={createTableData(network, "Other")}
            />
          </div>
        ),
      },
    ];
  }, [network]);

  return !network?.length ? (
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
