// Not used anymore

import { useState } from 'react';

import { TextField } from '../../../components';

import { login } from '../../../api/v1/api-services';

import localStorage from '../../../utils/localstorage';

import logo from '../../../assets/icons/cross-logo.svg';
import style from './in-app-login.module.scss';

const InAppLogin = () => {
  const [email, setEmail] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = (await login({
        email,
      })) as any;

      const accessToken = res?.headers?.authorization;

      localStorage.set('accessToken', accessToken || '');
      localStorage.set('user', res?.data?.data || '');
    } catch (error) {
      console.error('Error during login:', error);
    }
  };

  return (
    <div
      style={{
        width: '100%',
      }}
    >
      <img src={logo} alt="logo" className={style.logo} />{' '}
      <p className={style.title}>Let’s Start</p>
      <form style={{ width: '100%', marginTop: '10px' }}>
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
          <button
            onClick={(e) => {
              onSubmit(e);
            }}
          >
            Login
          </button>
        </div>
      </form>
    </div>
  );
};

export default InAppLogin;
