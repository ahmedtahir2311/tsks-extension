import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ArrowDownStockIcon from '../../../assets/icons/arrow-down-stock-icon';
import BackArrowIcon from '../../../assets/icons/back-arrow-icon';
import CrossIcon from '../../../assets/icons/cross-icon';
import style from './setting.module.scss';
import { CustomButton, Switch, TextField } from '../../../components';
import {
  addUrl,
  removeUrl,
  updateExtension,
} from '../../../api/v1/api-services';
import { ModeEnum } from '../../../enums/ModeEnums.enum';
import { testUrlsArray } from '../../../utils/test-data/test-urls';
import { ExtensionSettingsTypes } from '../../../types/extension-data-types';

export interface SettingProps {
  token: string;
  extensionData: ExtensionSettingsTypes;
  fetchData: () => void;
  setExtensionData: (val: any) => void;
}
const Setting = ({
  extensionData,
  fetchData,
  setExtensionData,
}: SettingProps) => {
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState<boolean>(false);
  const [newUrl, setNewUrl] = useState<string>('');
  const [newUrlError, setNewUrlError] = useState<string>('');

  const handleSwitchChange = async (switchName: string, isChecked: boolean) => {
    if (!extensionData) {
      return;
    }
    setExtensionData((prevData: any) => ({
      ...prevData,
      [switchName]: isChecked,
    }));
    await updateExtensionData({ ...extensionData, [switchName]: isChecked });
  };

  const handleSelect = (value: number) => {
    const updatedData = { ...extensionData, replayDuration: value };
    updateExtensionData(updatedData);
  };

  const updateExtensionData = async (body) => {
    try {
      const res = await updateExtension({ ...body });
      if (res?.status === 200) {
        fetchData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const addUrlFunc = async (body: string) => {
    try {
      const url = { newUrl: body };
      const res = await addUrl(url);
      if (res?.status === 200) {
        setNewUrl('');
        setNewUrlError('');
        fetchData();
      }
    } catch (error) {
      console.error(error);
      setNewUrlError(error?.response?.data?.msg);
    }
  };

  const removeUrlFunc = async (body: string) => {
    try {
      if (!body || typeof body !== 'string') {
        console.error('Invalid URL');
        return;
      }
      const url = { newUrl: body };
      const res = await removeUrl(url);
      if (res?.status === 200) {
        fetchData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  let UrlArray = Boolean(import.meta.env.MODE === ModeEnum.EXTENSION_UI)
    ? testUrlsArray
    : extensionData?.alwaysEnableUrls;

  const options = [
    { label: '1 minute', value: 1 },
    { label: '2 minutes', value: 2 },
    { label: '3 minutes', value: 3 },
    { label: '4 minutes', value: 4 },
    { label: '5 minutes', value: 5 },
  ];

  return (
    <form className={style.body}>
      <div className={style.topDiv}>
        <div className={style.img} onClick={() => navigate('/')}>
          <BackArrowIcon />
        </div>
        <span>Setting</span>
      </div>
      <div>
        <div className={style.toggleSection}>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Open captures in new tab</span>
            <div>
              <Switch
                name="openInNewTab"
                handleSwitchChange={handleSwitchChange}
                checked={extensionData?.openInNewTab || false}
              />
            </div>
          </div>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>
              Send diagnostic logs to cross check
            </span>
            <div>
              {' '}
              <Switch
                name="sendDiagnosticData"
                handleSwitchChange={handleSwitchChange}
                checked={extensionData?.sendDiagnosticData || false}
              />
            </div>
          </div>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Instant Replay</span>
            <div>
              {' '}
              <Switch
                name="instantReplay"
                handleSwitchChange={handleSwitchChange}
                checked={extensionData?.instantReplay || false}
              />
            </div>
          </div>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Instant Replay duration</span>
            <div
              className={style.menuDiv}
              onClick={() => setOpenMenu(!openMenu)}
            >
              <span>
                {extensionData?.replayDuration &&
                  `${extensionData?.replayDuration} minutes`}{' '}
              </span>
              <div style={{ rotate: openMenu ? '180deg' : '' }}>
                <ArrowDownStockIcon />
              </div>

              {openMenu && (
                <div className={style.menu}>
                  {options?.map((ele) => (
                    <span
                      key={ele.value}
                      onClick={() => handleSelect(ele.value)}
                    >
                      {ele.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className={style.toggleRow}>
            <span className={style.rowSpan}>Capture inactive envents</span>
            <div>
              {' '}
              <Switch
                name="captureInactiveEvents"
                handleSwitchChange={handleSwitchChange}
                checked={extensionData?.captureInactiveEvents || false}
              />
            </div>
          </div>
        </div>
        <div className={style.fieldDiv}>
          <TextField
            label={'Always enable Instant Replay'}
            placeholder={'Enter URL to enable'}
            className={style.textFieldClass}
            wraperClass={style.textFieldWrapper}
            name={'newUrl'}
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            errorMessage={newUrlError && newUrlError}
          />
          <CustomButton
            text={'Enable'}
            btnClass={style.btnClassStroke}
            handleClick={() => addUrlFunc(newUrl)}
            type={'button'}
          />
        </div>
        <div className={style.urlsDiv}>
          {UrlArray?.map((page, index) => (
            <div className={style.urlRow}>
              <span>{page}</span>
              <div
                style={{ width: '18px', height: '18px' }}
                onClick={() => removeUrlFunc(page)}
              >
                {' '}
                <CrossIcon />
              </div>
            </div>
          ))}
        </div>
      </div>
      {openMenu && (
        <div
          className={style.backdropDiv}
          onClick={() => {
            setOpenMenu(false);
          }}
        ></div>
      )}
    </form>
  );
};

export default Setting;
