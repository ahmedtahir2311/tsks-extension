import useCountDown from '../../hooks/use-count-down';
import ScreenRecording from '../../injected-ui/screen-recording/screen-recording';

const CountDown = (props) => {
  const { settings } = props;
  const {
    countDown,
    type,
    selectedArea = {},
    isTimerPaused,
    toggleTimer = () => {},
  } = useCountDown();
  let gradCount = null;
  if (!countDown && !!countDown) {
    gradCount = countDown;
  }
  const bg = `conic-gradient(tomato ${
    countDown * (gradCount === 3 ? 120 : 72)
  }deg, #555 0)`;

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

  const OverLay = () => {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          cursor: 'pointer',
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          pointerEvents: 'all',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onClick={toggleTimer}
      ></div>
    );
  };

  const OverlayBox = ({ area }) => {
    if (!area) return null;

    const { x, y, width, height } = area;

    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          cursor: 'pointer',
          pointerEvents: 'all',
        }}
        onClick={toggleTimer}
      >
        {/* Top */}
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: y,
            backgroundColor: 'rgba(0,0,0,0.4)',
          }}
          // onClick={toggleTimer}
        />
        {/* Left */}
        <div
          style={{
            position: 'fixed',
            top: y,
            left: 0,
            width: x,
            height,
            backgroundColor: 'rgba(0,0,0,0.4)',
          }}
          // onClick={toggleTimer}
        />
        {/* Right */}
        <div
          style={{
            position: 'fixed',
            top: y,
            left: x + width,
            width: `calc(100vw - ${x + width}px)`,
            height,
            backgroundColor: 'rgba(0,0,0,0.4)',
          }}
          // onClick={toggleTimer}
        />
        {/* Bottom */}
        <div
          style={{
            position: 'fixed',
            top: y + height,
            left: 0,
            width: '100vw',
            height: `calc(100vh - ${y + height}px)`,
            backgroundColor: 'rgba(0,0,0,0.4)',
          }}
          // onClick={toggleTimer}
        />
      </div>
    );
  };

  return (selectedArea as any)?.x ? (
    <div className={'overlay'} style={{ pointerEvents: 'none' }}>
      <OverlayBox
        area={selectedArea}
        // onClick={toggleTimer}
      />
      <div
        style={{
          position: 'absolute',
          top: `${(selectedArea as any)?.y}px`, // Adjust position to compensate for border
          left: `${(selectedArea as any)?.x}px`, // Adjust position to compensate for border
          width: `${(selectedArea as any)?.width}px`, // Subtract border width to maintain selection size
          height: `${(selectedArea as any)?.height}px`, // Subtract border height to maintain selection size
          border: `${2.5}px dashed #E25E3E`,
          boxSizing: 'border-box', // Ensure border is included in dimensions
          pointerEvents: 'none', // Ensure this doesn't interfere with selection
        }}
      ></div>
      {
        <>
          <div
            style={{
              position: 'absolute',
              top: `calc(${(selectedArea as any)?.y}px + ${
                (selectedArea as any)?.height / 2
              }px - 50px)`, // Adjust position to compensate for border
              left: `calc(${(selectedArea as any)?.x}px + ${
                (selectedArea as any)?.width
              }px + 20px)`,
              zIndex: 2,
            }}
          >
            <div
              className={'timer-container'}
              style={{ width: 100, height: 100 }}
            >
              <div
                className={'timer-pulser'}
                style={{ width: 100, height: 100 }}
              >
                <div className={'pulse'}></div>
              </div>
              <div
                className={'timer'}
                style={{
                  background: bg,
                  cursor: 'pointer',
                  opacity: 1,
                  width: 80,
                  height: 80,
                }}
                onClick={toggleTimer}
              >
                <span
                  className={'seconds'}
                  style={{ fontSize: isTimerPaused ? 14 : 50 }}
                >
                  {isTimerPaused ? 'PAUSED' : countDown}
                </span>
              </div>
            </div>
          </div>
          <div
            className={'text-container'}
            style={{
              position: 'absolute',
              bottom: '60px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 2,
            }}
          >
            {isTimerPaused ? (
              <div>Click Again to Resume</div>
            ) : (
              <div>Your screenshot will be captured in {countDown} seconds</div>
            )}

            <span>
              Click on the timer to {isTimerPaused ? 'resume' : 'pause'} the
              countdown
            </span>
          </div>
        </>
      }
    </div>
  ) : (
    <>
      <OverLay />
      <div className={'overlay-recorder'}>
        <div className={'timer-container'}>
          <div className={'timer-pulser'}>
            <div className={'pulse'}></div>
          </div>
          <div
            className={'timer'}
            style={{
              background: bg,
              cursor: 'pointer',
              opacity: 1,
            }}
            // onClick={toggleTimer}
          >
            <span
              className={'seconds'}
              style={{ fontSize: isTimerPaused ? 24 : 50 }}
            >
              {isTimerPaused ? 'PAUSED' : countDown}
            </span>
          </div>
        </div>

        <div className={'text-container'}>
          {isTimerPaused ? (
            <div>Click Again to Resume</div>
          ) : type === 'video' ? (
            <div>Your recording will start in {countDown} seconds</div>
          ) : (
            <div>Your screenshot will be captured in {countDown} seconds</div>
          )}
          {type === 'video' && (
            <>
              <span>Your microphone is currently muted.</span>
              <br />
            </>
          )}
          <span>
            Click on the timer to {isTimerPaused ? 'resume' : 'pause'} the
            countdown
          </span>
        </div>
      </div>
      {type === 'video' && (
        <ScreenRecording
          reset={toggleTimer}
          isTimer={true}
          settings={settings}
        />
      )}
    </>
  );
};

export default CountDown;
