import React from "react";
import "../assets/tailwind.css";

import { createRoot } from "react-dom/client";

import App from "./app";
// import Setting from "../extension-ui/components/setting";
// import InjectedApp from "../injected-ui";

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>

    <App />
    {/* <Setting /> */}
    {/* <InjectedApp /> */}
  </React.StrictMode>
);
