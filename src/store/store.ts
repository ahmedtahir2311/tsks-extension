import { createStore, applyMiddleware } from "redux";
import { composeWithDevTools } from "redux-devtools-extension";
import appReducer from "./reducer";

const store = createStore(
  appReducer,
  composeWithDevTools(applyMiddleware(/* any middleware you use */))
);

export default store;
