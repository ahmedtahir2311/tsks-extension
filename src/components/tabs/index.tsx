import style from "./tabs.module.scss";
import { TextField } from "../../components";
import CloseIcon from "../../assets/icons/close-icon";
import SearchIcon from "../../assets/icons/serach-icon";
import CrossIcon from "../../assets/icons/cross-icon";

export interface TabsProps {
  pages?: any;
  activeTab?: number;
  customClass?: string;
  customActive?: string;
  searchMode?: boolean;
  setActiveTab?: (index: number) => void;
  setActiveGeneralTab?: (index: number) => void;
  setOpenGeneralInfo?: (info: { open: boolean; data: any }) => void;
  cross?: boolean;
  backBg?: string;
  backBorder?: string;
};


const Tabs = ({
  pages,
  activeTab,
  customClass,
  customActive,
  searchMode,
  setActiveTab,
  setActiveGeneralTab,
  setOpenGeneralInfo,
  cross,
  backBg,
  backBorder,
}: TabsProps) => {
  const handleTabClick = (tabIndex) => {
    setActiveTab(tabIndex);
  };

  return (
    <div className={style.tabsContainer}>
      <div
        className={style.tabs}
        style={{
          borderBottom: backBorder,
          backgroundColor: backBg,
        }}
      >
        {cross && (
          <div
            onClick={() => {
              setOpenGeneralInfo({ open: false, data: {} });
              setActiveGeneralTab(0);
            }}
            style={{
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CrossIcon />
          </div>
        )}
        {pages?.map((page, index) => (
          <p
            className={`${style.tabTitle} ${customClass} ${activeTab === index ? `${style.active} ${customActive}` : ""
              }`}
            key={index}
            onClick={() => handleTabClick(index)}
          >
            {page?.tabTitle}
          </p>
        ))}
      </div>
      <div className="tab-content">
        {searchMode && (
          <TextField
            searchField={true}
            placeholder={"Search"}
            iconStart={<SearchIcon />}
            id={undefined}
            ref={undefined}
            type={undefined}
            icon={undefined}
            name={undefined}
            label={undefined}
            value={undefined}
            onClick={undefined}
            clearIcon={undefined}
            onClear={undefined}
            register={undefined}
            readOnly={undefined}
            onChange={undefined}
            className={undefined}
            isDisable={undefined}
            iconClass={undefined}
            wraperClass={undefined}
            errorMessage={undefined}
            onClickHandle={undefined}
            searchClearToggle={undefined}
            defaultValue={undefined}
            backCompo={undefined}
            onEnter={undefined}
          />
        )}
        {pages[activeTab]?.content}
      </div>
    </div>
  );
};

export default Tabs;
