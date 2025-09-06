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
    console.log("responseData in settings", responseData);
    if (res.ok && responseData?.extension) {
      await localStorage.set("settings", responseData?.extension);
      await localStorage.set(
        "defaultStorage",
        responseData?.extension?.userId?.checksDefaultStorage || "Default"
      );
      console.log("responseData?.extension?.isFloatingToolbar in settings", responseData?.extension?.floatingIconVisible)
      // reduxStore.dispatch({
      //   type: toggleFloatingToolbar,
      //   payload: responseData?.extension?.floatingIconVisible,
      // });
      store.dispatch(
        assignIsPublic(responseData?.extension?.linkType === "Public"),
      );
      store.dispatch(toggleFloatingToolbar(responseData?.extension?.floatingIconVisible));
      return responseData?.extension;
    } else {
      const errorMessage: any =
        Object?.values(responseData?.error || {})?.[0] || "Network Error"; // Extract the error message
      console.error(errorMessage);
    }
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
};
