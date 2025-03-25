const IconButton = ({ onClick, Icon, style = {}, tooltip }) => {
  return (
    <div className={"icon-button"} onClick={onClick} style={{ ...style }}>
      <Icon />
      <span className={"icon-tooltip"}>{tooltip}</span>
    </div>
  );
};

export default IconButton;
