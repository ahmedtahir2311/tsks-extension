import React from 'react';
import classes from './icon-button.module.scss';

const IconButton = ({ onClick, Icon, style, tooltip }) => {
  return (
    <div style={style} className={classes.button} onClick={onClick}>
      <Icon />
      <span className={classes.tooltip}>{tooltip}</span>
    </div>
  );
};

export default IconButton;
