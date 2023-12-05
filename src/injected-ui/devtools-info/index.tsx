import React from "react";

import style from "./style.module.scss";

const DevtoolsInfo = () => {
  return (
    <div className={style.modalChild}>
      <div className={style.tabsDiv}>
        <Tabs
          searchMode
          pages={pages}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          customClass={undefined}
          customActive={undefined}
        />
      </div>
      <div className={style.btnDiv}>
        <img src={downloadIcon} />
        {activeTab === 2 && <img src={shareIcon} />}
        <ButtonCustom
          iconStart={bugIcon}
          text={"Report bug to Cross Check App  "}
          btnClass={style.strokeBtn}
          iconEnd={undefined}
          handleClick={undefined}
          type={undefined}
          className={undefined}
          isLoading={undefined}
          disabled={undefined}
          btnLoaderClass={undefined}
          form={undefined}
          width={undefined}
          showProgress={undefined}
          progress={undefined}
          startCompo={undefined}
        />
        {activeTab !== 2 && (
          <ButtonCustom
            text={"Create"}
            iconStart={undefined}
            iconEnd={undefined}
            handleClick={undefined}
            type={undefined}
            className={undefined}
            isLoading={undefined}
            btnClass={undefined}
            disabled={undefined}
            btnLoaderClass={undefined}
            form={undefined}
            width={undefined}
            showProgress={undefined}
            progress={undefined}
            startCompo={undefined}
          />
        )}
      </div>
    </div>
  );
};

export default DevtoolsInfo;
