import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Checkbox, CustomButton, TextField } from '../../../components';
import { login } from '../../../api/v1/myApi';
import { setAuthHeader } from '../../../api/axios-config';

import style from './style.module.scss';
import Logo from '../../../assets/icons/logo';

const Login = ({ setLoggedIn }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm();

  const [password, setPassword] = useState(false);

  const goToSignUpLink = () => {
    window.open(import.meta.env.VITE_SIGNUP_URL, '_blank');
  };

  const emailValidate = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) ? true : 'Invalid Email';
  };

  const onSubmit = async (data) => {
    try {
      const res = await login({ ...data });

      const accessToken = res?.headers?.authorization;

      if (accessToken) {
        // Store the access token in Chrome local storage
        if (import.meta.env.VITE_IN_DEVELOPMENT) {
          localStorage.setItem('accessToken', accessToken);
          setAuthHeader(accessToken);
          setLoggedIn(true);
        } else {
          chrome.storage.local.set({ accessToken }, () => {
            // Set the Authorization header in Axios
            setAuthHeader(accessToken);
            setLoggedIn(true);
          });
        }
      } else {
        console.error('Access token not found in the response headers.');
      }
    } catch (error) {
      console.error('Error during login:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ width: '100%' }}>
      <div className={style.signUpSection}>
        <TextField
          label="Email"
          register={() =>
            register('email', {
              required: 'Required',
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
          register={() => register('password', { required: 'Required' })}
          placeholder="*******"
          name="password"
          type={password ? 'text' : 'password'}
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
          label={'Show Password'}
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
        <div style={{ width: '100%', textAlign: 'end' }}>
          <a
            href="https://www.app-dev.crosscheck.cloud/forgot-password"
            style={{ textDecoration: 'none', color: '#000' }}
            target="_blank"
          >
            <span
              style={{
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Forget Password?
            </span>
          </a>
        </div>

        <CustomButton
          text={'Login'}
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
          text={'Signup'}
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
    </form>
  );
};

export default Login;
