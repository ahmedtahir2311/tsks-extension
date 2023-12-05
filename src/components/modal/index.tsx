import { useEffect, useState } from "react";

import { EllipsisText } from "..";

import CloseIcon from "../../assets/icons/close-icon";

import { formatDate } from "../../utils/formated-date";
import { getAllDataFromModal } from "../../common";

import style from "./modal.module.scss";

const Index = ({ isModalOpen, setIsModalOpen, children }) => {
  const [generalInfo, setGeneralInfo] = useState({
    deviceInfo: "",
    browserInfo: "",
    url: "",
    screenDimension: "",
    geoLocation: "",
  });
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getAllDataFromModal();
        setGeneralInfo(data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []); // Empty

  return (
    <div
      id="popup-modal"
      className={`${
        isModalOpen ? "block" : "hidden"
      } fixed z-99999 top-0 right-0 bottom-0 left-0 flex items-center justify-center bg-[#00000040]`}
      // className={style.modal}
      // style={{ display: isModalOpen ? "block" : "none" }}
      onClick={() => {}}
    >
      <div className={style.innerContainer}>
        <div className={style.myElement}>
          {/* <div className="w-full h-full flex items-start gap-2.5"> */}
          <div className={style.myInnerDiv}>
            <div className={style.leftDiv}>
              {loading ? "is loading data..." : JSON.stringify(generalInfo)}
            </div>
            <div className={style.middleBorder}></div>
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

                    <p className="text-xs">John Wick</p>
                  </div>
                  <button
                    type="button"
                    className="bg-transparent hover:bg-[#00000020] rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center"
                    data-modal-hide="popup-modal"
                    onClick={handleClose}
                  >
                    <CloseIcon />
                    <span className="sr-only">Close modal</span>
                  </button>
                </div>
                <div className={style.generalDiv}>
                  <h6>General Info</h6>
                  <div className={style.generalInfo}>
                    <div className="url flex items-center justify-between">
                      <p className={style.innerP}>URL</p>
                      <EllipsisText
                        backClass="text-sm"
                        text={
                          "https://www.app-dev.crosscheck.cloud/projects/6524ee22cf185c1fef8026ff?active=3"
                        }
                        maxWords={40}
                      />
                    </div>
                    <div className={style.infoFlex}>
                      <p className={style.innerP}>Timestamp</p>
                      <EllipsisText
                        backClass="text-sm"
                        text={formatDate(new Date())}
                      />
                    </div>
                    <div className={style.infoFlex}>
                      <p className={style.innerP}>Device</p>
                      <EllipsisText
                        backClass="text-sm"
                        text={generalInfo?.deviceInfo}
                        maxWords={50}
                      />
                    </div>
                    <div className={style.infoFlex}>
                      <p className={style.innerP}>Browser</p>
                      <EllipsisText
                        backClass="text-sm"
                        text={generalInfo?.browserInfo}
                        maxWords={50}
                      />
                    </div>
                    <div className={style.infoFlex}>
                      <p className={style.innerP}>View-port Size</p>
                      <EllipsisText
                        backClass="text-sm"
                        text={generalInfo?.screenDimension}
                        maxWords={50}
                      />
                    </div>
                    <div className={style.infoFlex}>
                      <p className={style.innerP}>Country</p>
                      <EllipsisText
                        backClass="text-sm"
                        text={generalInfo?.geoLocation}
                        maxWords={50}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className={style.childrenDiv}>{children}</div>
            </div>
          </div>

          {/* <div className="p-4 md:p-5 text-center">This is Data Box</div> */}
        </div>
      </div>
    </div>
  );
};

export default Index;
