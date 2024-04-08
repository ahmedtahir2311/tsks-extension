import classes from './icon-button.module.scss';

const IconButton = ({ onClick, Icon, style, tooltip }) => {
  return (
    <div className={classes.button} onClick={onClick} style={{ ...style }}>
      <Icon />
      <span className={classes.tooltip}>{tooltip}</span>
    </div>
  );
};

export default IconButton;
