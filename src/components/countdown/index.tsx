import useCountDown from "../../hooks/use-count-down";

const CountDown = () => {
  const { countDown, type, selectedArea = {} } = useCountDown();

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
  // TODO Show text based on type. if video. show "Recording will start in"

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
            <div className={"timer"}>
              <span className={"seconds"}>{countDown}</span>
            </div>
          </div>
        </div>
      }
    </div>
  ) : (
    <div
      className={type === "video" ? "overlay-recorder" : "overlay-screenTimer"}
    >
      {type === "video" && (
        <div className={"text-container"}>
          <span>Recording will be started in </span>
        </div>
      )}
      <div className={"timer-container"}>
        <div className={"timer-pulser"}>
          <div className={"pulse"}></div>
        </div>
        <div className={"timer"}>
          <span className={"seconds"}>{countDown}</span>
        </div>
      </div>
    </div>
  );
};

export default CountDown;
