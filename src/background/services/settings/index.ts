import { API_BASE_URL } from '../../../constants/secrets';
import { setExtensionSettings, setPersonalInfo } from '../../../store/actions';
import store from '../../../store/store';
import localstorage from '../../../utils/localstorage';

export const sendSettingData = async (request, sender) => {
  return await store.dispatch(setExtensionSettings(request.data));
};

export const getSettingData = async (request, sender) => {
  const states = store.getState();
  return await states.extensionSettings;
};

export const getExtensionData = async () => {
  try {
    const states = store.getState();
    const token = await localstorage.get('accessToken');
    const AuthorizationToken = token || states.accessToken;

    if (!AuthorizationToken) {
      return;
    }

    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = AuthorizationToken;
    }

    const res = await fetch(
      `${API_BASE_URL}/api/extension/get-extension-data`,
      {
        method: 'GET',

        headers: headers,
      }
    );
    const responseData = await res.json();
    if (res.ok && responseData?.extension) {
      store.dispatch(setExtensionSettings(responseData?.extension));

      return responseData?.extension;
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || 'Network Error'; // Extract the error message
      console.error(errorMessage);
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};

export const getPersonalInformation = async () => {
  try {
    const states = store.getState();
    const token = await localstorage.get('accessToken');
    const AuthorizationToken = token || states.accessToken;

    if (!AuthorizationToken) {
      return;
    }

    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = AuthorizationToken;
    }

    const res = await fetch(`${API_BASE_URL}/api/extension/get-my-data`, {
      method: 'GET',

      headers: headers,
    });
    const responseData = await res.json();
    if (res.ok && responseData?.user) {
      store.dispatch(
        setPersonalInfo({
          ...responseData?.user,
        })
      );
      return responseData?.user;
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || 'Network Error'; // Extract the error message
      console.error(errorMessage);
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};
