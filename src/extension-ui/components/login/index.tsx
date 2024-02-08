import style from './style.module.scss';
import Logo from '../../../assets/icons/logo';

const Login = () => {
  return (
    <div className={style.logo}>
      <Logo />

      <p>
        <strong onClick={() => window.open('http://localhost:3000', '_blank')}>
          Login
        </strong>
        to use the extension!
      </p>
    </div>
  );
};

export default Login;
