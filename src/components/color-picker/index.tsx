import style from './color-picker.module.scss';

import CircleIcon from './icon';

const ColorPicker = ({ selectedColor, onClick }) => {
  return (
    <div className={style.colorPickerContainer}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {firstRowIcons.map((color) => (
          <CircleIcon
            color={color}
            isSelected={selectedColor === color}
            onClick={() => onClick(color)}
          />
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {secondRowIcons.map((color) => (
          <CircleIcon
            color={color}
            isSelected={selectedColor === color}
            onClick={() => onClick(color)}
          />
        ))}
      </div>
    </div>
  );
};

export default ColorPicker;

const firstRowIcons = ['#E61B1B', '#008055', '#FF407D', '#FF5500', '#FFAA00'];

const secondRowIcons = ['#401F71', '#5D0E41', '#613D30', '#008DDA', '#15F5BA'];
