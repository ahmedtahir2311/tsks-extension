import useCountDown from "../../hooks/use-count-down";
import ScreenRecording from "../../injected-ui/screen-recording/screen-recording";

const CountDown = () => {
  const {
    countDown,
    type,
    selectedArea = {},
    isTimerPaused,
    toggleTimer = () => {},
  } = useCountDown();
  const bg = `conic-gradient(tomato ${countDown * 120}deg, #555 0)`;

  if (countDown === -1) {
    return <></>;
  }

  if (countDown === 0) {
    return (
      <div
        style={{
          fontWeight: "bold",
          color: "white",
          textAlign: "center",
        }}
      >
        Processing....
      </div>
    );
  }

  return (selectedArea as any)?.x ? (
    <div className={"overlay"} style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: `${(selectedArea as any)?.y}px`, // Adjust position to compensate for border
          left: `${(selectedArea as any)?.x}px`, // Adjust position to compensate for border
          width: `${(selectedArea as any)?.width}px`, // Subtract border width to maintain selection size
          height: `${(selectedArea as any)?.height}px`, // Subtract border height to maintain selection size
          border: `${2.5}px dashed #E25E3E`,
          boxSizing: "border-box", // Ensure border is included in dimensions
          pointerEvents: "none", // Ensure this doesn't interfere with selection
        }}
      ></div>
      {
        <div
          style={{
            position: "absolute",
            top: `${(selectedArea as any)?.y}px`, // Adjust position to compensate for border
            left: `calc(${(selectedArea as any)?.x}px - 100px)`,
            zIndex: 2,
          }}
        >
          <div className={"timer-container"}>
            <div className={"timer-pulser"}>
              <div className={"pulse"}></div>
            </div>
            <div
              className={"timer"}
              style={{
                cursor: "pointer",
                position: "relative",
              }}
              onClick={toggleTimer}
            >
              <span
                className={"seconds"}
                style={{ fontSize: isTimerPaused ? 24 : 50 }}
              >
                {isTimerPaused ? "PAUSED" : countDown}
              </span>
            </div>
          </div>
        </div>
      }
    </div>
  ) : (
    <>
      <div className={"overlay-recorder"}>
        <div className={"timer-container"}>
          <div className={"timer-pulser"}>
            <div className={"pulse"}></div>
          </div>
          <div
            className={"timer"}
            style={{
              background: bg,
              cursor: "pointer",
              opacity: 1,
            }}
            onClick={toggleTimer}
          >
            <span
              className={"seconds"}
              style={{ fontSize: isTimerPaused ? 24 : 50 }}
            >
              {isTimerPaused ? "PAUSED" : countDown}
            </span>
          </div>
        </div>

        <div className={"text-container"}>
          {isTimerPaused ? (
            <div>Click Again to Resume</div>
          ) : type === "video" ? (
            <div>Your recording will start in {countDown} seconds</div>
          ) : (
            <div>Your screenshot will be captured in {countDown} seconds</div>
          )}
          {type === "video" && (
            <>
              <span>Your microphone is currently muted.</span>
              <br />
            </>
          )}
          <span>
            Click on the timer to {isTimerPaused ? "resume" : "pause"} the
            countdown
          </span>
        </div>
      </div>
      {type === "video" && (
        <ScreenRecording reset={toggleTimer} isTimer={true} />
      )}
    </>
  );
};

export default CountDown;
