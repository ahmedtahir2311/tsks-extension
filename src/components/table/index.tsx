import React, { useMemo, useRef, useState } from "react";
import { Resizable } from "react-resizable";
import "react-resizable/css/styles.css";
import ReactJson from "react-json-view";
import Tabs from "../tabs";

import CrossIcon from "../../assets/icons/cross-icon";
import style from "./table.module.scss";
import CollapsibleData from "../collapsible-data";
import { isErrorStatusCode } from "../../utils/helper";
import ObjectViewer from "../objectViewer";

interface Column {
  id: string;
  title: string;
}

interface Data {
  [key: string]: any;
}

interface ResizableHeaderCellProps {
  column: Column;
  onResize: (columnId: string, width: number) => void;
  width: number;
  isLastColumn?: boolean;
  children?: React.ReactNode; //
}

const ResizableHeaderCell: React.FC<ResizableHeaderCellProps> = ({
  column,
  onResize,
  width,
  isLastColumn,
  ...rest
}) => {
  const handleResize = (
    e: React.SyntheticEvent,
    { size }: { size: { width: number } }
  ) => {
    onResize(column.id, size.width);
  };

  const resizableComponent = isLastColumn ? null : (
    <Resizable
      width={width}
      height={0}
      handle={<div className={style.resizeHandle} />}
      onResize={handleResize}
      draggableOpts={{ enableUserSelectHack: false }}
    >
      <th {...rest} style={{ width }}>
        {column.title}
      </th>
    </Resizable>
  );

  return isLastColumn ? (
    <th {...rest} style={{ width: "100%" }}>
      {column.title}
    </th>
  ) : (
    resizableComponent
  );
};

interface ResizableTableProps {
  columns: Column[];
  data: Data[];
}
interface OpenGeneralInfo {
  open: boolean;
  data: {
    [key: string]: any;
    requestBody?: any; // Add this line to include requestBody in the type
    response?: any; // Add this line to include requestBody in the type
  };
}

const ResizableTable: React.FC<ResizableTableProps> = ({ columns, data }) => {
  const [openGeneralInfo, setOpenGeneralInfo] = useState<OpenGeneralInfo>({
    open: false,
    data: {},
  });
  const [activeGeneralTab, setActiveGeneralTab] = useState(0);
  const [isResizing, setIsResizing] = useState(false);
  const [columnWidths, setColumnWidths] = useState<{ [key: string]: number }>(
    {}
  );

  const handleResize = (columnId: string, width: number) => {
    const minWidth = -10;
    const maxWidth = 300;
    width = Math.max(minWidth, Math.min(width, maxWidth));
    setColumnWidths((prev) => ({ ...prev, [columnId]: width }));
    setIsResizing(true);
    // Delay setting isResizing back to false by 300 milliseconds
    setTimeout(() => {
      setIsResizing(false);
    }, 500);
  };

  const generalPages = useMemo(() => {
    return [
      {
        id: 0,
        tabTitle: "Headers",
        content: (
          <div>
            <CollapsibleData data={openGeneralInfo.data || {}} />
          </div>
        ),
      },
      openGeneralInfo?.data?.requestBody && {
        id: 1,
        tabTitle: "Payload",
        content: (
          <ObjectViewer data={openGeneralInfo?.data?.requestBody || {}} />
        ),
      },
      openGeneralInfo?.data?.response && {
        id: 2,
        tabTitle: "Response",
        content: (
          <div>
            <ObjectViewer data={openGeneralInfo?.data?.response || {}} />
          </div>
        ),
      },
      // {
      //   id: 3,
      //   tabTitle: "Response",
      //   content: (
      //     <div>
      //       <ReactJson
      //         src={{
      //           id: 10,
      //           title: "HP Pavilion 15-DK1056WM",
      //           description: "HP Pavilion 15-DK1056WM Gaming...",
      //           price: 1099,
      //           discountPercentage: 6.18,
      //           rating: 4.43,
      //           stock: 89,
      //           brand: "HP Pavilion",
      //           category: "laptops",
      //           thumbnail:
      //             "https://i.dummyjson.com/data/products/10/thumbnail.jpeg",
      //           images: [
      //             "https://i.dummyjson.com/data/products/10/1.jpg",
      //             "https://i.dummyjson.com/data/products/10/2.jpg",
      //             "https://i.dummyjson.com/data/products/10/3.jpg",
      //             "https://i.dummyjson.com/data/products/10/thumbnail.jpeg",
      //           ],
      //         }}
      //         theme="rjv-default"
      //         iconStyle="triangle"
      //         displayObjectSize={false}
      //         displayDataTypes={false}
      //         collapsed={true}
      //         enableClipboard={false}
      //       />
      //     </div>
      //   ),
      // },
      // {
      //   id: 4,
      //   tabTitle: "Timing",
      //   content: <div>{/* <div>Info</div> */}</div>,
      // },
      // {
      //   id: 5,
      //   tabTitle: "Initiator",
      //   content: <div>{/* <div>Info</div> */}</div>,
      // },
    ];
  }, [openGeneralInfo]);

  const tableRef: any = useRef();

  const getMenuPosition = () => {
    if (!tableRef.current) return {};

    const buttonRect = tableRef?.current?.getBoundingClientRect();

    return {
      top: "385px",
      right: "117px",
    };
  };

  return (
    <>
      <div className={style.mainWrapper} ref={tableRef}>
        <table className={style.resizableTable}>
          <thead>
            <tr>
              {columns?.map((column, index) => (
                <ResizableHeaderCell
                  key={column?.id}
                  column={column}
                  onResize={handleResize}
                  width={columnWidths[column?.id] || 70}
                  isLastColumn={index === columns?.length - 1}
                >
                  <span className={style.dataHeader}>{column?.title}</span>
                </ResizableHeaderCell>
              ))}
            </tr>
          </thead>
          <tbody>
            {data?.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns?.map((column, colIndex) => (
                  <td
                    style={{
                      padding: '5px',
                    }}
                    key={column?.id}
                    onClick={() =>
                      !isResizing &&
                      setOpenGeneralInfo({ open: true, data: row.item })
                    }
                  >
                    <Resizable
                      width={columnWidths[column?.id] || 70}
                      height={0}
                      handle={<div className={style.resizeHandle} />}
                      onResize={(e, { size }) => {
                        handleResize(column?.id, size?.width);
                      }}
                      draggableOpts={{ enableUserSelectHack: false }}
                      style={{
                        width: columnWidths[column?.id] || 70,
                        minWidth: columnWidths[column?.id] || 70, // Set minimum width
                        overflow:
                          colIndex === columns?.length - 1
                            ? "hidden"
                            : "visible", // Prevent overflow for the last cell
                      }}
                    >
                      <div
                        className={style.dataText}
                        style={{
                          color: isErrorStatusCode(row?.status) ? "red" : "",
                        }}
                      >
                        {row[column?.id]}
                      </div>
                    </Resizable>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {openGeneralInfo.open && !isResizing && (
        <div className={style.generalInfo} style={getMenuPosition()}>
          <div className={style.tabsSection}>
            <Tabs
              cross={true}
              backBorder=" 1px solid #2A2C33"
              backBg=" #F3F3F3"
              customActive={style.customActive}
              setOpenGeneralInfo={setOpenGeneralInfo}
              setActiveGeneralTab={setActiveGeneralTab}
              customClass={style.customTabs}
              pages={generalPages.filter((x) => !!x?.tabTitle)}
              activeTab={activeGeneralTab}
              setActiveTab={setActiveGeneralTab}
              searchMode={false}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ResizableTable;
