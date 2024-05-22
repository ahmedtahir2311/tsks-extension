import { API_BASE_URL } from '../../../constants/secrets';
import { clearDevtools, setRecordingTabId } from '../../../store/actions';
import store from '../../../store/store';
import localstorage from '../../../utils/localstorage';

export const createCheck = async (request, sender) => {
  try {
    const states = store.getState();
    const extensionSetting = states?.extensionSettings || {};
    const { tabs = [], devTools = {} } = states;
    const recordDevTools = extensionSetting.devtoolsRecording;

    let devtools = devTools;

    if (recordDevTools) {
      for (const tab of tabs) {
        if (tab && devtools[tab?.tabId]) {
          if (!devtools?.[tab?.tabId]?.tabInfo) {
            devtools[tab.tabId].tabInfo = [];
          }

          devtools?.[tab?.tabId] && devtools?.[tab?.tabId]?.tabInfo?.push(tab);
        }
      }
    }

    const location = await getLocation();
    const token = await localstorage.get('accessToken');
    const AuthorizationToken = token || states.accessToken;
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = AuthorizationToken;
    }
    const res = await fetch(`${API_BASE_URL}/api/checks/create-check`, {
      method: 'POST',
      body: JSON.stringify({
        url: request.data.deviceInfo?.url,
        device: request.data?.deviceInfo?.device,
        browser: request.data?.deviceInfo?.browser,
        viewPortSize: request?.data?.deviceInfo?.viewPortSize,
        networkSpeed: request?.data?.deviceInfo?.networkSpeed,
        country: location,
        devtools,
        ...(request?.data?.comment ? { comment: request?.data?.comment } : {}),
        ...(request?.data?.file?.length ? { file: request?.data?.file } : {}),
        type: request.data.type,
        source: request.data.source,
        duration: request.data.duration,
        recStartTime: request.data.recStartTime,
        recEndTime: request.data.recEndTime,
        pauseTimes: request.data.pauseTimes,
        resumeTimes: request.data.resumeTimes,
        startTime: request.data.startTime,
        endTime: request.data.endTime,
        shouldCreatePublicLink: extensionSetting.linkType === 'Public',
      }),
      headers: headers,
    });
    const responseData = await res.json();

    if (res.ok) {
      store.dispatch(setRecordingTabId(null));
      store.dispatch(clearDevtools());

      chrome.scripting.executeScript({
        target: { tabId: sender.tab.id },
        func: (link, shouldOpenInNextTab) => {
          navigator.clipboard
            .writeText(link)
            .then(function () {})
            .catch(function (error) {
              console.error('Error copying text to clipboard: ', error);
            });

          if (shouldOpenInNextTab) window.open(link, '_blank');
        },
        args: [responseData?.link, extensionSetting?.openInNewTab || false],
      });

      return { msg: responseData.msg }; // Return the response if the request was successful
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || 'Network Error'; // Extract the error message
      console.error('Error:', errorMessage);
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};

const getLocation = async () => {
  return new Promise((resolve, reject) => {
    try {
      localstorage.get('location').then((location) => {
        if (typeof location !== 'string') {
          fetch('http://ip-api.com/json')
            .then((response) => {
              if (!response.ok) {
                reject('Error fetching location details');
              }
              return response.json();
            })
            .then((data) => {
              const { country, city } = data;
              let location = `${country}`;
              if (city && country) {
                location = `${city}, ${country}`;
              }
              localstorage.set('location', location).then(() => {
                resolve(location);
                return;
              });
            });
        } else {
          resolve(location);
          return;
        }
      });
    } catch (error) {
      reject('Error fetching location details');
      return;
    }
  });
};
