import { API_BASE_URL } from '../../../constants/secrets';
import store from '../../../store/store';
import localStorage from '../../../utils/localstorage';

export const sendSettingData = async (request, sender) => {
  return await localStorage.set('settings', request.data);
};

export const getExtensionData = async () => {
  try {
    const token = await localStorage.get('accessToken');
    const AuthorizationToken = token;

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
      await localStorage.set('settings', responseData?.extension);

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
    const token = await localStorage.get('accessToken');
    const AuthorizationToken = token;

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
      await localStorage.set('personalInfo', responseData?.user);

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
