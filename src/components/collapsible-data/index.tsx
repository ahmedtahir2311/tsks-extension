import { useState } from "react";

import arrow from "../../assets/icons/arrowDown.svg";

import style from "./collapsible.module.scss";

const CollapsibleData = () => {
  const [show, setShow] = useState(true);
  const [show2, setShow2] = useState(true);
  const [show3, setShow3] = useState(true);
  return (
    <>
      <div className={style.main} style={{ marginTop: "-11px" }}>
        <div className={style.title} onClick={() => setShow(!show)}>
          <img
            src={arrow}
            style={{
              rotate: show ? "" : " 270deg",
              background: "none",
              border: "none",
            }}
          />
          <span>General</span>
        </div>
        {show && (
          <>
            <div className={style.child}>
              <div className={style.row}>
                <div className={style.left}>Request Url</div>
                <div className={style.right}>
                  https://api-dev.crosscheck.cloud/api/widgets/admin-analytics-widget/
                </div>
              </div>
              <div className={style.row}>
                <div className={style.left}>Request Method:</div>
                <div className={style.right}>GET</div>
              </div>
              <div className={style.row}>
                <div className={style.left}>Status Code:</div>
                <div className={style.right}>200 OK</div>
              </div>
              <div className={style.row}>
                <div className={style.left}>Remote Address:</div>
                <div className={style.right}>3.17.104.144:443</div>
              </div>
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
          <img
            src={arrow}
            style={{
              rotate: show2 ? "" : " 270deg",
              background: "none",
              border: "none",
            }}
          />
          <span>Response Headers</span>
        </div>
        {show2 && (
          <div className={style.child}>
            <div className={style.row}>
              <div className={style.left}>
                Access-Control-Allow-Credentials:
              </div>
              <div className={style.right}>true</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Access-Control-Allow-Origin:</div>
              <div className={style.right}>
                https://www.app-dev.crosscheck.cloud
              </div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Access-Control-Expose-Headers:</div>
              <div className={style.right}>authorization</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Content-Length:</div>
              <div className={style.right}>277</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Content-Type:</div>
              <div className={style.right}>application/json; charset=utf-8</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Date:</div>
              <div className={style.right}>Thu, 23 Nov 2023 17:05:26 GMT</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Etag:</div>
              <div className={style.right}>
                W/"115-GKIBosG3c2qZtAJN45bjfQCgko0"
              </div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Server:</div>
              <div className={style.right}>nginx/1.18.0 (Ubuntu)</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Timing-Allow-Origin:</div>
              <div className={style.right}>*</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Vary:</div>
              <div className={style.right}>Origin</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>X-Powered-By:</div>
              <div className={style.right}>Express</div>
            </div>
          </div>
        )}
      </div>
      <div className={style.main}>
        <div className={style.title} onClick={() => setShow3(!show3)}>
          <img
            src={arrow}
            style={{
              rotate: show3 ? "" : " 270deg",
              background: "none",
              border: "none",
            }}
          />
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
            <div className={style.row}>
              <div className={style.left}>Accept-Encoding:</div>
              <div className={style.right}>gzip, deflate, br</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Accept-Language:</div>
              <div className={style.right}>en-GB,en-US;q=0.9,en;q=0.8</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Content-Length:</div>
              <div className={style.right}>277</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Authorization:</div>
              <div className={style.right}>
                eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NTI2YTUwOTI2YzdiZTNjNWQyOTU2OTgiLCJpYXQiOjE3MDA2NjAzNzEsImV4cCI6MTcwMDkxOTU3MX0.zH8yryaFbDxbN2rFTrWYosMzN0i4RX5XFKdEr99-P2Q
              </div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Connection:</div>
              <div className={style.right}>keep-alive</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Host</div>
              <div className={style.right}>api-dev.crosscheck.cloud</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>If-None-Match:</div>
              <div className={style.right}>
                W/"115-GKIBosG3c2qZtAJN45bjfQCgko0"
              </div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Last-Accessed-Workspace:</div>
              <div className={style.right}>6527b9d5927c226c8c0c4f23</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Origin:</div>
              <div className={style.right}>
                https://www.app-dev.crosscheck.cloud
              </div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Referer:</div>
              <div className={style.right}>
                https://www.app-dev.crosscheck.cloud/
              </div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Sec-Ch-Ua:</div>
              <div className={style.right}>
                "Google Chrome";v="119", "Chromium";v="119",
                "Not?A_Brand";v="24"
              </div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Sec-Ch-Ua-Mobile:</div>
              <div className={style.right}>?0</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Sec-Ch-Ua-Platform:</div>
              <div className={style.right}>"Windows"</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Sec-Fetch-Dest:</div>
              <div className={style.right}>empty</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Sec-Fetch-Mode:</div>
              <div className={style.right}>cors</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>Sec-Fetch-Site:</div>
              <div className={style.right}>same-site</div>
            </div>
            <div className={style.row}>
              <div className={style.left}>User-Agent:</div>
              <div className={style.right}>
                Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36
                (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CollapsibleData;
