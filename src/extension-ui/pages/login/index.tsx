import { CROSSCHECK_WEBSITE } from '../../../constants/secrets';

import arrow from '../../../assets/icons/arrow.svg';
import logo from '../../../assets/icons/cross-logo.svg';

import style from './style.module.scss';
import InAppLogin from './in-app-login';
import { ModeEnum } from '../../../enums/ModeEnums.enum';

const Login = () => {
  if (import.meta.env.MODE === ModeEnum.UNDER_DEVELOPMENT) {
    return <InAppLogin />;
  }
  return (
    <div className={style.login} style={{ width: '340px' }}>
      <img src={logo} alt="logo" className={style.logo} />

      <h1>Signup to Crosscheck</h1>
      <div className={style.innerFlex}>
        <img src={arrow} alt="" />
        <p>Take Screenshots or Record Your Display</p>
      </div>
      <div className={style.innerFlex}>
        <img src={arrow} alt="" />
        <p>
          Use Instant Replay to review the last 2-5 minutes of your activity.
        </p>
      </div>
      <div className={style.innerFlex}>
        <img src={arrow} alt="" />
        <p>
          Share and submit tickets along with browser activity logs to assist in
          debugging.
        </p>
      </div>
      <button
        className={style.btn}
        onClick={() => window.open(CROSSCHECK_WEBSITE, '_blank')}
      >
        Signup
      </button>
      <div className={style.flex}>
        <p>
          Already have an account?
          <button
            className={style.btn1}
            onClick={() => window.open(CROSSCHECK_WEBSITE, '_blank')}
          >
            Login
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
