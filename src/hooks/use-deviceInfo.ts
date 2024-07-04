import React, { useEffect, useState } from "react";

import { getDeviceInfo } from "../common";

const useDeviceInfo = () => {
  const [deviceInfo, setDeviceInfo] = useState<deviceProps>({
    url: "",
    device: "",
    browser: "",
    viewPortSize: "",
    networkSpeed: "",
    location: "",
  });

  useEffect(() => {
    (async () => {
      const deviceInfo: deviceProps = await getDeviceInfo();

      setDeviceInfo(deviceInfo);
    })();
  }, []);

  return { deviceInfo };
};

export default useDeviceInfo;

type deviceProps = {
  url: string;
  device: string;
  browser: string;
  viewPortSize: string;
  networkSpeed: string;
  location: string;
};
