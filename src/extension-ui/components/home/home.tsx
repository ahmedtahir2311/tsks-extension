import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import CaptureScreenshot from "../capture-screenshot";
import ScreenRecording from "../../components/screen-recording";
import Logo from "../../../assets/icons/logo";
import InstantReplay from "../../components/instant-replay";
import SettingIcon from "../../../assets/icons/setting-icon";
import { Checkbox, TextField } from "../../../components";
import Button from "../../../components/button-custom";

import style from "./home.module.scss";
import { login } from "../../../api/v1/myApi";
import { setAuthHeader } from "../../../api/axios-config";
import Setting from "../setting";



const Home = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm();
  const [password, setPassword] = useState(false);
  const [setting, setSetting] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  const goToSignUpLink = () => {
    window.open("https://www.app-dev.crosscheck.cloud/sign-up", "_blank");
  };

  const emailValidate = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) ? true : "Invalid Email";
  };

  // useEffect(() => {
  //   const checkAccessToken = () => {
  //     chrome.storage.local.get("accessToken", (result) => {
  //       if (chrome.runtime.lastError) {
  //         console.error(
  //           "Error retrieving access token:",
  //           chrome.runtime.lastError
  //         );
  //         return;
  //       }
  //       const storedAccessToken = result.accessToken;
  //       if (storedAccessToken) {
  //         console.log(storedAccessToken, "stored token");
  //       }
  //     });
  //   };

  //   checkAccessToken();
  // }, []);

  const onSubmit = async (data) => {
    try {
      console.log('---',import.meta.env.VITE_IN_DEVELOPMENT)
      const res = await login({ ...data });

      const accessToken = res?.headers?.authorization;

      if (accessToken) {
        // Store the access token in Chrome local storage
        if(import.meta.env.VITE_IN_DEVELOPMENT){
          localStorage.setItem('accessToken', accessToken);
          setAuthHeader(accessToken);
        setLoggedIn(true);
      }
      else {console.log(chrome);
      chrome.storage.local.set({ accessToken }, () => {
        // Set the Authorization header in Axios
        setAuthHeader(accessToken);
        setLoggedIn(true);
      });}
      } else {
        console.error("Access token not found in the response headers.");
      }
    } catch (error) {
      console.error("Error during login:", error);
    }
  };

  return (
    <>
      {setting ? (
        <Setting setSetting={setSetting} />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* {JSON.stringify(location)} */}
          <div className={style.body}>
            <div className={style.logo}>
              <Logo />
            </div>
            {!loggedIn ? (
              <div className={style.signUpSection}>
                <TextField
                  label="Email"
                  register={() =>
                    register("email", {
                      required: "Required",
                      validate: emailValidate,
                    })
                  }
                  placeholder="email@address.com"
                  name="email"
                  type="email"
                  className={style.textFieldClass}
                  wraperClass={style.textFieldWrapper}
                  searchField={undefined}
                  id={undefined}
                  ref={undefined}
                  icon={undefined}
                  value={undefined}
                  onClick={undefined}
                  clearIcon={undefined}
                  onClear={undefined}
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
                  label="Password *"
                  register={() =>
                    register("password", { required: "Required" })
                  }
                  placeholder="*******"
                  name="password"
                  type={password ? "text" : "password"}
                  className={style.textFieldClass}
                  wraperClass={style.textFieldWrapper}
                  searchField={undefined}
                  id={undefined}
                  ref={undefined}
                  icon={undefined}
                  value={undefined}
                  onClick={undefined}
                  clearIcon={undefined}
                  onClear={undefined}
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
            ) : (
              <>
                <div className={style.customFlexContainer}>
                  <CaptureScreenshot />
                  <ScreenRecording />
                  <InstantReplay />
                </div>
                <div className={style.lowerDiv}>
                  <div
                    className={style.settingContainer}
                    onClick={() => setSetting(true)}
                  >
                    <SettingIcon />
                    <p> Settings</p>
                  </div>
                  <p>Go to App</p>
                </div>
              </>
            )}
          </div>
        </form>
      )}
    </>
  );
};

export default Home;
