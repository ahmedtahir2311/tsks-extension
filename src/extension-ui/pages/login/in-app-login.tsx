import { useState } from "react";

import { Checkbox, CustomButton, TextField } from "../../../components";

import { login } from "../../../api/v1/api-services";

import { CROSSCHECK_WEBSITE } from "../../../constants/secrets";
import localStorage from "../../../utils/localstorage";

import logo from "../../../assets/icons/cross-logo.svg";
import style from "./in-app-login.module.scss";

const InAppLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const goToSignUpLink = () => {
    window.open(import.meta.env.VITE_SIGNUP_URL, "_blank");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login({
        email,
        password,
      });

      const accessToken = res?.headers?.authorization;
      localStorage.set("accessToken", accessToken);
      localStorage.set("defaultStorage", res?.data?.data?.defaultStorage || "Default");
    } catch (error) {
      console.error("Error during login:", error);
    }
  };

  return (
    <div
      style={{
        width: "100%",
      }}
    >
      <img src={logo} alt="logo" className={style.logo} />{" "}
      <p className={style.title}>Let’s Start</p>
      <form onSubmit={onSubmit} style={{ width: "100%", marginTop: "10px" }}>
        <div className={style.signUpSection}>
          <TextField
            label="Email"
            placeholder="email@address.com"
            name="email"
            type="email"
            className={style.textFieldClass}
            wraperClass={style.textFieldWrapper}
            searchField={undefined}
            id={undefined}
            ref={undefined}
            icon={undefined}
            value={email}
            onClick={undefined}
            clearIcon={undefined}
            onClear={undefined}
            readOnly={undefined}
            onChange={(e) => setEmail(e.target.value)}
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
            label="Password"
            placeholder="*******"
            name="password"
            type={isPasswordVisible ? "text" : "password"}
            className={style.textFieldClass}
            wraperClass={style.textFieldWrapper}
            searchField={undefined}
            id={undefined}
            ref={undefined}
            icon={undefined}
            value={password}
            onClick={undefined}
            clearIcon={undefined}
            onClear={undefined}
            readOnly={undefined}
            onChange={(e) => setPassword(e.target.value)}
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
            handleChange={() => setIsPasswordVisible((prev) => !prev)}
            id={undefined}
            name={undefined}
            checked={undefined}
            register={undefined}
            className={undefined}
            errorMessage={undefined}
            readOnly={undefined}
            containerClass={style.containerClass}
            onLabelClick={undefined}
            partial={undefined}
            checkMarkAfter={undefined}
          />
          <div style={{ width: "100%", textAlign: "end", margin: "12px 0px" }}>
            <a
              href={`${CROSSCHECK_WEBSITE}/forgot-password`}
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

          <CustomButton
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
          <CustomButton
            text={"Signup"}
            btnClass={style.btnClassStroke}
            handleClick={goToSignUpLink}
            className={style.btnClassName}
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
      </form>
    </div>
  );
};

export default InAppLogin;
