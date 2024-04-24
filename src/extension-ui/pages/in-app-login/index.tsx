import { useState } from "react";
import { useForm } from "react-hook-form";
import { Checkbox, CustomButton, TextField } from "../../../components";
import { login } from "../../../api/v1/api-services";
import logo from "../../../assets/icons/cross-logo.svg";

import style from "./styles.module.scss";
import { storeToken } from "../../../utils/access-token-util";
import { CROSSCHECK_WEBSITE } from "../../../constants/secrets";
import store from "../../../store/store";
import { STORE_ACCESS_TOKEN, storeAccessToken } from "../../../store/actions";
import { reduxStore } from "../../../utils/redux-store";

const InAppLogin = ({ setIsManualAuth }) => {
  const { register, handleSubmit } = useForm();

  const [password, setPassword] = useState(false);

  const goToSignUpLink = () => {
    window.open(import.meta.env.VITE_SIGNUP_URL, "_blank");
  };

  const emailValidate = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) ? true : "Invalid Email";
  };

  const onSubmit = async (data) => {
    try {
      const res = await login({ ...data });

      const accessToken = res?.headers?.authorization;
      storeToken.set(accessToken);
      await reduxStore.set({
        type: STORE_ACCESS_TOKEN,
        payload: accessToken,
      });

      setIsManualAuth(true);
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
      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ width: "100%", marginTop: "10px" }}
      >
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
            label="Password"
            register={() => register("password", { required: "Required" })}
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
