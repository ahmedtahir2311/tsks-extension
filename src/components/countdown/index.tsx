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

  return (selectedArea as any)?.x ? (
    <span className={"seconds"} style={{ color: "red" }}>
      {JSON.stringify(selectedArea)}
    </span>
  ) : (
    <div
      className={type === "video" ? "overlay-recorder" : "overlay-screenTimer"}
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
  );
};

export default CountDown;
