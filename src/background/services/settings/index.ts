import { API_BASE_URL } from "../../../constants/secrets";
import { assignIsPublic, toggleFloatingToolbar } from "../../../store/actions";
import store from "../../../store/store";

import localStorage from "../../../utils/localstorage";
import { reduxStore } from "../../../utils/redux-store.util";

export const getExtensionData = async () => {
  try {
    const token = await localStorage.get("accessToken");
    const AuthorizationToken = token;

    if (!AuthorizationToken) {
      return;
    }

    const headers = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = AuthorizationToken;
    }

    const res = await fetch(
      `${API_BASE_URL}/api/extension/get-extension-data`,
      {
        method: "GET",

        headers: headers,
      }
    );
    const responseData = await res.json();
    if (res.ok && responseData?.extension) {
      await localStorage.set("settings", responseData?.extension);
      await localStorage.set(
        "defaultStorage",
        responseData?.extension?.userId?.checksDefaultStorage || "Default"
      );

      return responseData?.extension;
    } else {
      if(responseData?.msg === "Session Expired!" || responseData?.status === 401){
        await localStorage.remove("settings");
        await localStorage.remove("accessToken");
      }
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || "Network Error"; // Extract the error message
      console.error(errorMessage);
    }
  } catch (error) {
    if(error.response.data.msg === "Session Expired!"){
      await localStorage.remove("settings");
      await localStorage.remove("accessToken");
    }
    return { error: error.message };
  }
};
