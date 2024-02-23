import { useEffect, useState } from 'react';
import { Route, MemoryRouter as Router, Routes } from 'react-router-dom';

import Home from './pages/home/home';
import Login from './pages/login';
import Setting from './pages/setting';

import { setAuthHeader } from '../api/axios-config';
import { getExtensionData } from '../api/v1/myApi';

import style from './extension-menu.module.scss';
import { sendSettingData } from '../common';
import { ModeEnum } from '../enums/ModeEnums.enum';
import InjectedApp from '../injected-ui/app';
import { handleAuth } from '../utils/accessTokenUtils';
import { testAccessToken } from '../utils/testAccessToken';

const App = () => {
  const [accessToken, setAccessToken] = useState<string>(Boolean(import.meta.env.MODE === ModeEnum.EXTENSION_UI) ? testAccessToken : "");
  const [extensionData, setExtensionData] = useState(null);

  useEffect(() => {
    handleAuth(accessToken, setAccessToken, setAuthHeader)
  }, []);

  useEffect(() => {
    if (accessToken) {
      console.log("enetere")
      fetchData();
    }
  }, [accessToken]);

  const fetchData = async () => {
    try {
      console.log("response 34343")
      const response = await getExtensionData();
      console.log("response", response)
      setExtensionData(response?.data?.extension);
      sendSettingData(response?.data?.extension);
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <div className={style.body}>

      <Router>
        {import.meta.env.MODE === ModeEnum.INJECTED_UI ? (
          <InjectedApp />
        ) : (

          <Routes>
            {accessToken ? (
              <>
                <Route path="/" element={<Home />} />
                <Route
                  path="/settings"
                  element={<Setting token={accessToken} setExtensionData={setExtensionData} extensionData={extensionData} fetchData={fetchData} />}
                />
              </>
            ) : (
              <Route path="/" element={<Login />} />
            )}
          </Routes>
        )}
      </Router>
    </div>

  );
};

export default App;
