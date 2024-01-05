import { useState } from "react";

import style from "./collapsible.module.scss";
import ArrowDownIcon from "../../assets/icons/arrow-down-icon";
import { statusCodes, statusColors } from "../../constants";

const CollapsibleData = ({ data }) => {
  const [show, setShow] = useState(true);
  const [show2, setShow2] = useState(true);
  const [show3, setShow3] = useState(true);

  console.log(data);
  return (
    <>
      <div className={style.main} style={{ marginTop: "-11px" }}>
        <div className={style.title} onClick={() => setShow(!show)}>
          <ArrowDownIcon />
          <span>General</span>
        </div>
        {show && (
          <>
            <div className={style.child}>
              {data.url && (
                <div className={style.row}>
                  <div className={style.left}>Request Url</div>
                  <div className={style.right}>{data.url}</div>
                </div>
              )}
              {data.method && (
                <div className={style.row}>
                  <div className={style.left}>Request Method:</div>
                  <div className={style.right}>{data.method}</div>
                </div>
              )}
              {data.statusCode && (
                <div className={style.row}>
                  <div className={style.left}>Status Code:</div>
                  <div className={style.right}>
                    <span
                      style={{
                        display: "inline-block",
                        width: "10px",
                        height: "10px",
                        background: statusColors[data.statusCode],
                        borderRadius: "50%",

                        marginRight: "10px",
                      }}
                    />
                    {`${data.statusCode} ${statusCodes[data.statusCode]}`}
                  </div>
                </div>
              )}
              {data.ip && (
                <div className={style.row}>
                  <div className={style.left}>Remote Address:</div>
                  <div className={style.right}>{data.ip}</div>
                </div>
              )}
              <div className={style.row}>
                <div className={style.left}>Referrer Policy:</div>
                <div className={style.right}>
                  strict-origin-when-cross-origin
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <div className={style.main}>
        <div className={style.title} onClick={() => setShow2(!show2)}>
          <div
            style={{
              rotate: show2 ? "" : " 270deg",
              background: "none",
              border: "none",
            }}
          >
            <ArrowDownIcon />
          </div>

          <span>Response Headers</span>
        </div>
        {show2 && (
          <div className={style.child}>
            {data.responseHeaders.length
              ? data.responseHeaders.map((x) => (
                  <div className={style.row}>
                    <div className={style.left}>{x.name}:</div>
                    <div className={style.right}>{x.value}</div>
                  </div>
                ))
              : "No Data"}
          </div>
        )}
      </div>
      <div className={style.main}>
        <div className={style.title} onClick={() => setShow3(!show3)}>
          <div
            style={{
              rotate: show3 ? "" : " 270deg",
              background: "none",
              border: "none",
            }}
          >
            <ArrowDownIcon />
          </div>

          <span>Request Headers</span>
        </div>
        {show3 && (
          <div className={style.child}>
            <div className={style.row}>
              <div className={style.left}>Accept:</div>
              <div className={style.right}>
                application/json, text/plain, */*
              </div>
            </div>
            {data.requestHeaders.length
              ? data.requestHeaders.map((x) => (
                  <div className={style.row}>
                    <div className={style.left}>{x.name}:</div>
                    <div className={style.right}>{x.value}</div>
                  </div>
                ))
              : "No Data"}
          </div>
        )}
      </div>
    </>
  );
};

export default CollapsibleData;
