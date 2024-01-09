import React, { useEffect, useState } from "react";
import { getUserActions } from "../../../common";
import NoDataIcon from "../../../assets/icons/no-data-icon";

import ActionsText from "../../../components/actions-text";

const index = ({ actions }) => {
  // const [actions, setActions] = useState([]);
  // const [loading, setLoading] = useState(false);

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       setLoading(true);
  //       // #todo: here will be the function of getting the consoles
  //       const data: any = await getUserActions("");
  //       data.data && setActions(data.data);
  //     } catch (error) {
  //       console.error("Error fetching Consoles data:", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };
  //   fetchData();
  // }, []);

  return (
    <div style={{ height: "340px", overflowY: "auto" }}>
      {" "}
      {actions.length ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            alignItems: "flex-start",
          }}
        >
          {actions?.map((x) => (
            <ActionsText data={x} />
          ))}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <NoDataIcon />
        </div>
      )}
    </div>
  );
};

export default index;
