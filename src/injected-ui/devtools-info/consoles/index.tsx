import React, { useEffect, useMemo, useState } from "react";
import NoDataIcon from "../../../assets/icons/no-data-icon";
import { ConsoleText, FilterTag } from "../../../components";
import { getConsolesByType } from "../../../common";

const ConsolesTab = ({}) => {
  const [consoles, setConsoles] = useState({});
  const [loading, setLoading] = useState(false);

  const [activeTag, setActiveTag] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // #todo: here will be the function of getting the consoles
        const data: any = await getConsolesByType("");
        data?.data && setConsoles(data);
      } catch (error) {
        console.error("Error fetching Consoles data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const tagsPages = useMemo(() => {
    return [
      {
        id: 0,
        text: "Errors",
        type: "error",
        count: consoles["errors"]?.length || 0,
        content: (
          <div>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {consoles["errors"]?.length ? (
                consoles["errors"]?.map((ele, index) => <>{ele.createdAt}</>)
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
          </div>
        ),
      },
      {
        id: 1,
        text: "Warnings",
        type: "warning",
        count: consoles["warns"]?.length || 0,
        content: (
          <div>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {consoles["warns"]?.length ? (
                consoles["warns"]?.map((ele, index) => <>{ele.createdAt}</>)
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
          </div>
        ),
      },
      {
        id: 2,
        text: "Info",
        type: "info",
        count: consoles["logs"]?.length || 0,
        content: (
          <div>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {consoles["logs"]?.length ? (
                consoles["logs"]?.map((ele, index) => <>{ele.createdAt}</>)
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
            </div>{" "}
          </div>
        ),
      },
    ];
  }, [consoles]);

  return (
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
  );
};

export default ConsolesTab;

const consoles = [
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
