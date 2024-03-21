import React, { useState } from "react";
import ButtonCustom from "../button-custom";
import { checkChecks } from "../../common";
import { mediaTypes } from "../../constants";
import style from '../../injected-ui/devtools-info/style.module.scss'
import BugIcon from "../../assets/icons/bug-icon";
import { GeneralInfoType } from "../../types/general-info";
import { ExtensionSettingsTypes } from "../../types/extension-data-types";
import DownloadIcon from "../../assets/icons/download-icon";
import { secondsToTimeFormat } from "../../utils/second-to-time-format";

interface SubmitCheckProps {
    type: string;
    generalInfo: GeneralInfoType;
    actionData?: any[];
    consoleData?: any;
    networkData?: any;
    viewInfo: {
        tabs?: any[];
        preview?: string;
        data?: string;
    };
    editedImage: string;
    trimValues: number[];
    extensionData: ExtensionSettingsTypes;
    onClose: () => void;
    setTrim: (values: number[]) => void;
    setIsLoading: (val: boolean) => void
}

const SubmitCheck = ({
    type,
    generalInfo,
    actionData,
    consoleData,
    networkData,
    viewInfo,
    editedImage,
    trimValues,
    extensionData,
    onClose,
    setTrim,
    setIsLoading
}: SubmitCheckProps) => {
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [isHovering, setIsHovering] = useState<boolean>(false)
    const onSubmit = async () => {
        console.log("enetered")
        const formattedTrimValues = secondsToTimeFormat(trimValues)
        try {
            setIsSubmitting(true);
            setIsLoading(true)
            const body = {
                generalInfo: {
                    browser: generalInfo?.browserInfo,
                    device: generalInfo?.deviceInfo,
                    country: generalInfo?.geoLocation,
                    networkSpeed: generalInfo?.internetSpeedInfo,
                    viewPortSize: generalInfo?.screenDimension,
                    url: generalInfo?.url,
                },
                actions: type === "captureScreenShot" ? [] : actionData,
                consoles: type === "captureScreenShot" ? [] : Object.values(consoleData)?.flatMap((x) => x),
                network: type === "captureScreenShot" ? [] : networkData.All,
                tabs: viewInfo?.tabs || [],
                preview: viewInfo?.preview || "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg",
                mediaType: mediaTypes[type],
                mediaSource: Boolean(editedImage) ? editedImage : viewInfo?.data,
                startTime: formattedTrimValues.length ? formattedTrimValues[0] : null,
                endTime: formattedTrimValues.length ? formattedTrimValues[1] : null
            };

            // Make API call to check checks
            const { resp: { data } }: any = await checkChecks(body);
            setIsSubmitting(false);
            setIsLoading(false)
            if (data && extensionData?.openInNewTab) window.open(data?.link, "_blank")
            onClose()
            setTrim([])
            return true;
        } catch (error) {
            console.error("Submit error:", error);
            setIsSubmitting(false);
            return false;
        }
    };

    return (
        <div className={style.btnDiv} style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div onMouseOver={() => setIsHovering(true)} onMouseLeave={() => setIsHovering(false)}>
                <DownloadIcon isActive={isHovering} />
            </div>
            <div className={style.innerBtn}>
                {/* <ButtonCustom
                    iconStart={<BugIcon />}
                    text={"Report bug to Cross Check App  "}
                    btnClass={style.strokeBtn}
                /> */}
                <ButtonCustom
                    text={"Create"}
                    handleClick={onSubmit}
                    disabled={isSubmitting}
                    isLoading={isSubmitting}
                />
            </div>
        </div>
    );
};

export default SubmitCheck;
