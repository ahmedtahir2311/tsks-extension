import React, { useEffect, useState } from "react";
import CaptureScreenshot from "../capture-screenshot";
import ScreenRecording from "../../components/screen-recording";
import Logo from "../../../assets/icons/logo";
import InstantReplay from "../../components/instant-replay";
import SettingIcon from "../../../assets/icons/setting-icon";
import { Checkbox, TextField } from "../../../components";
import Button from "../../../components/button-custom";

import style from "./home.module.scss";

const Home = () => {
  const [password, setPassword] = useState(false);

  const goToSignUpLink = () => {
    window.open("https://www.app-dev.crosscheck.cloud/sign-up", "_blank");
  };

  return (
    <>
      {/* {JSON.stringify(location)} */}
      <div className={style.body}>
        <div className={style.logo}>
          <Logo />
        </div>
        <div className={style.signUpSection}>
          <TextField
            label={"Email"}
            placeholder={"email@address.com"}
            className={style.textFieldClass}
            wraperClass={style.textFieldWrapper}
            searchField={undefined}
            id={undefined}
            ref={undefined}
            type={undefined}
            icon={undefined}
            name={undefined}
            value={undefined}
            onClick={undefined}
            clearIcon={undefined}
            onClear={undefined}
            register={undefined}
            readOnly={undefined}
            onChange={undefined}
            iconStart={undefined}
            isDisable={undefined}
            iconClass={undefined}
            errorMessage={undefined}
            onClickHandle={undefined}
            searchClearToggle={undefined}
            defaultValue={undefined}
            backCompo={undefined}
            onEnter={undefined}
          />
          <TextField
            label={"Password"}
            placeholder={password ? "Enter Password" : "******"}
            className={style.textFieldClass}
            wraperClass={style.textFieldWrapper}
            type={password ? "text" : "password"}
            searchField={undefined}
            id={undefined}
            ref={undefined}
            icon={undefined}
            name={undefined}
            value={undefined}
            onClick={undefined}
            clearIcon={undefined}
            onClear={undefined}
            register={undefined}
            readOnly={undefined}
            onChange={undefined}
            iconStart={undefined}
            isDisable={undefined}
            iconClass={undefined}
            errorMessage={undefined}
            onClickHandle={undefined}
            searchClearToggle={undefined}
            defaultValue={undefined}
            backCompo={undefined}
            onEnter={undefined}
          />
          <Checkbox
            label={"Show Password"}
            handleChange={() => setPassword((prev) => !prev)}
            id={undefined}
            name={undefined}
            checked={undefined}
            register={undefined}
            className={undefined}
            errorMessage={undefined}
            readOnly={undefined}
            containerClass={undefined}
            onLabelClick={undefined}
            partial={undefined}
            checkMarkAfter={undefined}
          />
          <div style={{ width: "100%", textAlign: "end" }}>
            <a
              href="https://www.app-dev.crosscheck.cloud/forgot-password"
              style={{ textDecoration: "none", color: "#000" }}
              target="_blank"
            >
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Forget Password?
              </span>
            </a>
          </div>

          <Button
            text={"Login"}
            btnClass={style.btnClass}
            className={undefined}
            iconStart={undefined}
            iconEnd={undefined}
            handleClick={undefined}
            type={undefined}
            isLoading={undefined}
            disabled={undefined}
            btnLoaderClass={undefined}
            form={undefined}
            width={undefined}
            showProgress={undefined}
            progress={undefined}
            startCompo={undefined}
          />
          <Button
            text={"Signup"}
            btnClass={style.btnClassStroke}
            handleClick={goToSignUpLink}
            className={undefined}
            iconStart={undefined}
            iconEnd={undefined}
            type={undefined}
            isLoading={undefined}
            disabled={undefined}
            btnLoaderClass={undefined}
            form={undefined}
            width={undefined}
            showProgress={undefined}
            progress={undefined}
            startCompo={undefined}
          />
        </div>
        {/* <div className={style.customFlexContainer}>
          <CaptureScreenshot />
          <ScreenRecording />
          <InstantReplay />
        </div> */}

        <div className={style.lowerDiv}>
          <div className={style.settingContainer}>
            <SettingIcon />
            <p> Settings</p>
          </div>
          <p>Go to App</p>
        </div>
      </div>
    </>
  );
};

export default Home;
