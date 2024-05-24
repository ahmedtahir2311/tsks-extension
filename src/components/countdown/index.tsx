import useCountDown from '../../hooks/use-count-down';

const CountDown = () => {
  const countDown = useCountDown();

  return (
    <div className={'timer-container'}>
      <div className={'timer-pulser'}>
        <div className={'pulse'}></div>
      </div>
      <div className={'timer'}>
        <span className={'seconds'}>{countDown}</span>
      </div>
    </div>
  );
};

export default CountDown;
