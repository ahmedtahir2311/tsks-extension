import React from "react";
import "../assets/extension-main.css";

import { createRoot } from "react-dom/client";

import App from "./app";
// import Setting from "../extension-ui/components/setting";
// import InjectedApp from "../injected-ui";

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <div className="extension-root">
      <App />
    </div>
    {/* <Setting /> */}
    {/* <InjectedApp /> */}
  </React.StrictMode>
);
