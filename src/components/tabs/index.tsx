import style from "./tabs.module.scss";
import { TextField } from "../../components";
import CloseIcon from "../../assets/icons/close-icon";
import SearchIcon from "../../assets/icons/search.svg";

const Tabs = ({ pages, activeTab, searchMode, setActiveTab }) => {
  const handleTabClick = (tabIndex) => {
    setActiveTab(tabIndex);
  };

  return (
    <div className={style.tabsContainer}>
      <div className={style.tabs}>
        {pages?.map((page, index) => (
          <p
            className={`${style.tabTitle} ${
              activeTab === index ? style.active : ""
            }`}
            key={index}
            onClick={() => handleTabClick(index)}
          >
            {page.tabTitle}
          </p>
        ))}
      </div>
      <div className="tab-content">
        {searchMode && (
          <TextField
            searchField={true}
            placeholder={"Search"}
            iconStart={SearchIcon}
          />
        )}
        {pages[activeTab].content}
      </div>
    </div>
  );
};

export default Tabs;
