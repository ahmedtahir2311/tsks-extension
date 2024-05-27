import useCountDown from '../../hooks/use-count-down';

const CountDown = () => {
  const { countDown } = useCountDown();

  if (countDown === -1) {
    return <></>;
  }

  if (countDown === 0) {
    return (
      <div
        style={{
          fontWeight: 'bold',
          color: 'white',
          textAlign: 'center',
        }}
      >
        Processing....
      </div>
    );
  }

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
