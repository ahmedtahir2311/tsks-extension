import { useState } from 'react';

import ArrowDownStockIcon from '../../assets/icons/arrow-down-stock-icon';

import style from './drop-down.module.scss';

interface DropdownProps {
  label: string;
  defaultValue?: number;
  onSelect?: (value: number) => void;
  options: OptionProps[];
  noOptionsHeader?: boolean;
  optionsHeader?: string;
  displayTowardsTop?: boolean;
}

interface OptionProps {
  label: string;
  value: number;
}

const Dropdown = ({
  defaultValue,
  onSelect,
  options = [],
  noOptionsHeader = true,
  optionsHeader = 'Select',
  label = 'Select',
  displayTowardsTop = false,
}: DropdownProps) => {
  const [openMenu, setOpenMenu] = useState<boolean>(false);
  const [selectedDelay, setSelectedDelay] = useState<number>(
    defaultValue || options[0].value
  );

  const handleSelect = (value: number) => {
    setSelectedDelay(value);
    onSelect(value);
  };

  return (
    <div
      className={`${style.menuDiv} ${openMenu && style.menuIsOpen}`}
      onClick={() => setOpenMenu(!openMenu)}
    >
      <span>{label}</span>
      <div style={{
        width: "16px",
        height: "16px",
      }}>

      <ArrowDownStockIcon />
      </div>

      {openMenu && (
        <div className={`${style.menu} ${displayTowardsTop && style.menuTowardsTop}`}>
          {!noOptionsHeader && (
            <span className={style.menuTitle}>{optionsHeader}</span>
          )}
          {options?.map((ele) => (
            <span key={ele.value} onClick={() => handleSelect(ele.value)}>
              {ele.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
