import React, { useLayoutEffect, useState } from "react";

import CloseIcon from "../../assets/icons/close-icon";

import style from "./modal.module.scss";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { ModalActionEnum } from "../../enums/ModalActionEnum.enum";

const Index = ({ isModalOpen, handleClose, children, className, type }) => {
  return (
    <div
      id="popup-modal"
      style={{ display: isModalOpen ? "block" : "none" }}
      className={`${style.modal}`}
      onClick={() => { }}
    >
      <div className={style.innerContainer}>
        <div className={`${style.myElement} ${className}`}>
          <div className={style.myInnerDiv}>

            <PanelGroup
              direction="horizontal"
              id="group"
              style={{
                gap: "10px",
              }}
            >
              {(type === ModalActionEnum.CAPTURE_SCREENSHOT) && (
                <button
                  type="button"
                  className={style.cstmBtn}
                  data-modal-hide="popup-modal"
                  onClick={handleClose}
                  style={{ position: 'absolute', right: "6%", zIndex: 1, cursor: 'pointer' }}
                >
                  <CloseIcon />
                  <span className={style.srOnly}>Close modal</span>
                </button>
              )}
              <Panel id="left-panel" defaultSize={65}>
                {children[0]}{" "}
              </Panel>
              {(type === ModalActionEnum.CAPTURE_SCREENSHOT) ? ('') : (
                <>
                  <PanelResizeHandle
                    id="resize-handle"
                    className={style.middleBorder}
                  />
                  <Panel id="right-panel">
                    <div className={style.rightDiv}>
                      <div>
                        <div className={style.topDiv}>
                          <div className={style.nameDiv}>
                            <img
                              height={30}
                              width={30}
                              style={{ borderRadius: "50%" }}
                              src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAYAAAAeP4ixAAAACXBIWXMAAAsTAAALEwEAmpwYAAAC6UlEQVR4nO2ZXWiOYRjHf+ZzxLAkiQOfs1lTlEU5UEI7c4BoDsbJEFpKdkTKjnzswFdKDtd8TU4wiinNwcpnYhxoSGJMiLG9uvR/67byvs/7PrP7Vu+v7qP3vv7P/36f5/64rhty5PjvmAGsB/YC9cBBoBZYCgwhcAYDVcBDIJGiPQOWECiTgNuO2VdAI3AIqFGzN/NEv38FjgCLCIixjsGnQAUw6C9984ADfd5QAzCSADgtQ21AQYT+NphiYAfwVrHn8cxU4CfwAyjLIn4a0KnBrMAjm2XiXAyNPc4n5o0LMrExhsYcaTzHI60yUR5z2f4G9Pqc9O0aSFFMnS7p2ArohccyMDumzhfpjMETN2Ugzk49Xhqf8UiDTKyNobFQGvfxSK1M1MXQ2CmNY3hkuUxcj6FxSRrr8MhKmfiU5fF8GPBRGhV45IZM7EpxUEyFxeyWxjU8klx+szlnJSmTxiM8ckYmLKHKlk3SaMQjG2TihZKnTKlRrGlU4hE7J53VOalLuUZU8pyjiZ2eTcs7d2WoJIOYUsXYPAuGepnan0FMnWKOExDzZcqyvQkRz1fvFbOYwGiSMdtbClP0Gw1cUd9mAmQy8CZColWkPrajTydQ2iIMpNgp1AXLgwgDSeboHQRMu0zOTVNCSqimFSQTleWZySkp+hVoA/2uQQVFKXBPg7gcoX+jsxkuIABKlNl1O7VfK2ino9Cp2lul8hQwjwHGEqhVygp7ZaZHNeBMyjm2n5xUbLKgfQtYDQz9h/4ZAWx1TqsJlXFOpJnc6bBV7Kgzv6y9BLYD+f3o/3cWV6U7j+SD7LPYBozrx+cUAFucuWbttfKVbLLPPxgFXHSEWweoar6sz8VRk7xkxXCgRULvgDUMPJXOJ9eiYkXGHHZ24Fn4Xdo75MVuuzJipi5velQJ9E25vHTrxjgy+/QPXCUcmuXJrrwjc0dB1YRDtbPgROZDmrtyn60z6iDyAzCbSNNsc86RIwfR+AUnligdzeBw0AAAAABJRU5ErkJggg=="
                            />

                            <p className={style.textSm}>John Wick</p>
                          </div>
                          <button
                            type="button"
                            className={style.cstmBtn}
                            data-modal-hide="popup-modal"
                            onClick={handleClose}
                          >
                            <CloseIcon />
                            <span className={style.srOnly}>Close modal</span>
                          </button>
                        </div>
                        {children[1]}
                      </div>
                      <div className={style.childrenDiv}> {children[2]}</div>
                    </div>
                  </Panel>

                </>
              )}
            </PanelGroup>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
