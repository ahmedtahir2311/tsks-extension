import InAppLogin from './in-app-login';

import { CROSSCHECK_WEBSITE } from '../../../constants/secrets';
import { ModeEnum } from '../../../enums/ModeEnums.enum';

import arrow from '../../../assets/icons/arrow.svg';
import logo from '../../../assets/icons/cross-logo.svg';

import style from './style.module.scss';

const Login = () => {
  // if (import.meta.env.MODE === ModeEnum.UNDER_DEVELOPMENT) {
    // return <InAppLogin />;
  // } else {
    return (
      <div className={style.login} style={{ width: '340px' }}>
        <img src={logo} alt="logo" className={style.logo} />

        <h1>Signup to Crosscheck Now</h1>
        <div className={style.innerFlex}>
          <img src={arrow} alt="" />
          <p>Quick Bugs Reporting and Easy Debugging</p>
        </div>
        <div className={style.innerFlex}>
          <img src={arrow} alt="" />
          <p>Capture Bugs, Not Just Screenshots or Screen Recording</p>
        </div>
        <div className={style.innerFlex}>
          <img src={arrow} alt="" />
          <p>Safeguarding Your Data, Respecting Your Privacy.</p>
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
  // }
};

export default Login;
