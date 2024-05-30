import services from "..";
import { actionsForReact } from "../../../store/actions";
import store from "../../../store/store";

export const dispatchStore = async (request) => {
  try {
    console.log(" i am in services worker debounce");
    const res = store.dispatch(
      actionsForReact[request.data.type](request.data.payload)
    );
    return res;
  } catch (error) {
    console.error(error);
    return "Action Failed";
  }
};

export const getStore = async (request) => {
  try {
    const states = store.getState();
    return request.data.get ? states[request.data.get] : states;
  } catch (error) {
    console.error(error);
    return null;
  }
};
