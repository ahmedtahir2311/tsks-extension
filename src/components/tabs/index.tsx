import style from "./tabs.module.scss";
import { TextField } from "../../components";
import CloseIcon from "../../assets/icons/close-icon";
import SearchIcon from "../../assets/icons/serach-icon";

const Tabs = ({
  pages,
  activeTab,
  customClass,
  customActive,
  searchMode,
  setActiveTab,
}) => {
  const handleTabClick = (tabIndex) => {
    setActiveTab(tabIndex);
  };

  return (
    <div className={style.tabsContainer}>
      <div className={style.tabs}>
        {pages?.map((page, index) => (
          <p
            className={`${style.tabTitle} ${customClass} ${
              activeTab === index ? `${style.active} ${customActive}` : ""
            }`}
            key={index}
            onClick={() => handleTabClick(index)}
          >
            {page?.tabTitle}
          </p>
        ))}
      </div>
      <div className="tab-content" style={{ marginTop: "10px" }}>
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
