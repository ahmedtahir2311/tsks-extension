// Right Section of modal
import { useEffect, useMemo, useState } from "react";
import DownloadIcon from "../../assets/icons/download-icon";
import GeneralInfo from "./general-info";
import { CustomButton } from "..";
import FileInput from "../file-input";
import AttachFile from "../../assets/icons/attach-file";
import { getGeneralInfo } from "../../utils/device-info";
import { reduxStore } from "../../utils/redux-store.util";
import NewCrossIcon from "../../assets/icons/new-cross-icon";

const Comments = ({
  handleDownload,
  allowCopy,
  isSubmitting,
  handleCopy,
  handleCreate,
}) => {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);

  useEffect(() => {
    reduxStore.dispatch({ type: "addCommentFile", payload: files });
  }, [files]);

  const onFileChangeHandler = async (e) => {
    try {
      setFiles((pre) => [...pre, ...e.acceptedFiles]);
    } catch (error) {
      console.error(error);
    }
  };

  const onFileRemove = (id) => {
    try {
      const newFiles = files.filter((x) => x.id !== id);
      setFiles(newFiles);
    } catch (error) {
      console.error(error);
    }
  };

  const textChangeHandler = (e) => {
    setText(e.target.value);
    reduxStore.dispatch({ type: "addCommentText", payload: e.target.value });
  };

  const { isTab, isMobile } = useMemo(() => {
    return screen.width < 480
      ? { isTab: false, isMobile: true }
      : screen.width < 980
      ? { isTab: true, isMobile: false }
      : { isTab: false, isMobile: false };
  }, [screen.width]);

  return (
    <div className={"comment-main"}>
      <GeneralInfo />

      <textarea
        rows={isMobile ? 1 : isTab ? 3 : 10}
        placeholder="Write your Comment here"
        className={"area"}
        onChange={textChangeHandler}
        value={text}
      />
      <div>
        <div className={"comment-files"}>
          {files?.map((x) => {
            return (
              <div key={x.id} className="comment-textWrapper">
                <p className={"comment-textSm"}>{x.fileName}</p>
                <div
                  className="comment-fileRemove"
                  onClick={() => {
                    onFileRemove(x.id);
                  }}
                >
                  <NewCrossIcon />
                </div>
              </div>
            );
          })}
        </div>

        <FileInput
          multiple
          onChangeHandler={onFileChangeHandler}
          accept={{
            "application/pdf": [".pdf"],
            "application/msword": [".doc"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
              [".docx"],
            "application/vnd.ms-excel": [".xls"],
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
              [".xlsx"],
            "application/vnd.ms-powerpoint": [".ppt"],
            "application/vnd.openxmlformats-officedocument.presentationml.presentation":
              [".pptx"],
            "text/plain": [".txt"],
            "text/csv": [".csv"],
            "text/markdown": [".md"],
            "application/rtf": [".rtf"],
            "image/jpeg": [".jpg", ".jpeg"],
            "image/png": [".png"],
            "image/gif": [".gif"],
            "image/bmp": [".bmp"],
            "video/mp4": [".mp4"],
            "video/quicktime": [".mov"],
            "video/x-ms-wmv": [".wmv"],
            "video/x-matroska": [".mkv"],

            "application/*": [".rar", ".zip"],
          }}
        >
          <div className={"attachment"}>
            <AttachFile />
            <input
              type="text"
              className={"input-text"}
              placeholder="Attach file here"
            />
          </div>
        </FileInput>
        <div className={"separator"} />
      </div>

      <div className={"modalFooter"}>
        <div className={"downloadButton"} onClick={handleDownload}>
          <DownloadIcon />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {allowCopy && (
            <CustomButton
              text="Copy"
              handleClick={handleCopy}
              btnClass={"btnClass"}
            />
          )}

          <CustomButton
            text={"Create"}
            handleClick={handleCreate}
            disabled={isSubmitting}
            isLoading={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default Comments;
