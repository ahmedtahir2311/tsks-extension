const IconButton = ({
  onClick,
  Icon,
  style = {},
  tooltip,
  disabled = false,
}) => {
  console.log('disabled: ', disabled);
  return (
    <div
      className={"icon-button"}
      onClick={disabled ? () => {} : () => onClick()}
      style={{ ...style, cursor: disabled ? "not-allowed" : "pointer" }}
      role="button"
    >
      <Icon isStackEmpty={disabled}/>
      <span className={"icon-tooltip"}>{tooltip}</span>
    </div>
  );
};

export default IconButton;
