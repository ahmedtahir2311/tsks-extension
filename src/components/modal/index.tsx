import React, { useEffect, useState } from 'react';

import { EllipsisText } from '..';

import CloseIcon from '../../assets/icons/close-icon';
import userIcon from '../../assets/images/user.svg';

import { formatDate } from '../../utils/formated-date';
import {
  // sendMessageToBackground,
  // sendMessageToTheBackground,
  // apiLayer,
  getDeviceInfo,
} from '../../common/communicationWithBackground';

const Index = ({ isModalOpen, setIsModalOpen }) => {
  const [generalInfo, setGeneralInfo] = useState({});
  const handleClose = () => {
    setIsModalOpen(false);
  };

  const getGeneralDetailsHandler = async () => {
    await getDeviceInfo();

    // apiLayer('GET_GENERAL_DETAILS');
    // sendMessageToTheBackground(
    //   { type: 'GET_GENERAL_DETAILS' },
    //   (responce: any) => {
    //     console.log('got Responce from background', responce);
    //     // setGeneralInfo(responce.data);
    //   }
    // );
  };

  useEffect(() => {
    getGeneralDetailsHandler();
  }, []);

  return (
    <div
      id="popup-modal"
      className={`${
        isModalOpen ? 'block' : 'hidden'
      } fixed z-99999 top-0 right-0 bottom-0 left-0 flex items-center justify-center bg-[#00000040]`}
    >
      <div className="relative bg-white rounded-lg shadow p-6">
        <div className="w-[80vw] h-[48rem] ">
          <div className="w-full h-full flex items-start gap-2.5	">
            <div className="flex-initial h-full xl:w-[70%]  sm:w-[60%] border-2">
              Player
            </div>
            <div className="flex-none h-full border-[1px]"></div>
            <div className="flex-initial  xl:w-[30%] sm:w-[40%] ">
              <div className="flex items-center justify-between">
                <div className="flex items-center justify-between gap-1.5">
                  <img
                    className="w-[24px] h-[24px] rounded-[50%]"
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
              <div className="general-info pt-2.5">
                <h6>General Info</h6>
                <div className="general-details pt-1 flex flex-col gap-2.5	">
                  <div className="url flex items-center justify-between">
                    <p className="text-sm">URL</p>
                    <EllipsisText
                      backClass="text-sm"
                      text={
                        'https://www.app-dev.crosscheck.cloud/projects/6524ee22cf185c1fef8026ff?active=3'
                      }
                      maxWords={40}
                    />
                  </div>
                  <div className="time-stamp flex items-center justify-between">
                    <p className="text-sm">Timestamp</p>
                    <EllipsisText
                      backClass="text-sm"
                      text={formatDate(new Date())}
                    />
                  </div>
                  <div className="device flex items-center justify-between">
                    <p className="text-sm">Device</p>
                    <EllipsisText
                      backClass="text-sm"
                      text={formatDate(new Date())}
                      maxWords={50}
                    />
                  </div>
                  <div className="browser flex items-center justify-between">
                    <p className="text-sm">Browser</p>
                    <EllipsisText
                      backClass="text-sm"
                      text={formatDate(new Date())}
                      maxWords={50}
                    />
                  </div>
                  <div className="view-port-size flex items-center justify-between">
                    <p className="text-sm">View-port Size</p>
                    <EllipsisText
                      backClass="text-sm"
                      text={formatDate(new Date())}
                      maxWords={50}
                    />
                  </div>
                  <div className="country flex items-center justify-between">
                    <p className="text-sm">Country</p>
                    <EllipsisText
                      backClass="text-sm"
                      text={formatDate(new Date())}
                      maxWords={50}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* <div className="p-4 md:p-5 text-center">This is Data Box</div> */}
        </div>
      </div>
    </div>
  );
};

export default Index;
