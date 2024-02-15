import arrow from "../../../assets/icons/arrow.svg";
import logo from "../../../assets/icons/logo.svg";
import style from "./login.module.scss";

const PreAuthPage = ({ setNavToPreAuth }) => {
  return (
    <div className={style.login} style={{width:'340px'}}>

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
      <button className={style.btn}>Signup</button>
      <div className={style.flex}>
        <p>
          Already have an account?
          <button className={style.btn1} onClick={(() => setNavToPreAuth(false))}>Login</button>
        </p>
      </div>
    </div>
  );
};

export default PreAuthPage;
