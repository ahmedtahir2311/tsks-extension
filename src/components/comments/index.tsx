import React, { useState } from "react";

import attachICON from "../../assets/icons/AttachFile.svg";

import NewCrossIcon from "../../assets/icons/new-cross-icon";
import DownloadIcon from "../../assets/icons/download-icon";
import GeneralInfo from "./general-info";
import style from "./style.module.scss";
import { CustomButton } from "..";
import FileInput from "../file-input";

const Index = ({
  handleDownload,
  allowCopy,
  isSubmitting,
  handleCopy,
  handleCreate,
}) => {
  const [text, setText] = useState("");

  const [files, setFiles] = useState([]);

  const onFileChangeHandler = async (e) => {
    try {
      setFiles((pre) => [...pre, ...e.acceptedFiles]);
    } catch (error) {
      console.error(error);
    }
  };
  const textChangeHandler = (e) => {
    setText(e.target.value);
  };

  const handleSubmit = async () => {
    await handleCreate({ comment: text, file: files });
  };
  return (
    <div className={style.main}>
      <GeneralInfo />
      <div className={style.separator} />

      <textarea
        rows={10}
        placeholder="Write your Comment here"
        className={style.area}
        onChange={textChangeHandler}
        value={text}
      />

      <div className={style.files}>
        {files?.map((x) => {
          return <p className={style.textSm}>{x.fileName}</p>;
        })}
      </div>

      <FileInput
        multiple
        onChangeHandler={onFileChangeHandler}
        accept={{
          "text/*": [
            ".pdf",
            ".doc",
            ".docx",
            ".xls",
            ".xlsx",
            ".ppt",
            ".pptx",
            ".txt",
            ".csv",
            ".md",
            ".rtf",
            ".txt",
          ],
          "images/*": [".jpg", ".jpeg", ".png", ".gif", ".bmp"],
          "video/*": [
            ".mp4",
            ".mov",
            ".wmv",
            ".mkv",
            ".x-ms-wmv",
            ".x-matroska",
            ".quicktime",
          ],
          "compressed/*": [".zip", ".rar"],
          "attachment/*": [],
        }}
      >
        <div className={style.attachment}>
          <img src={attachICON} alt="image" />
          <input
            type="text"
            className={style.text}
            placeholder="Attach file here"
          />
        </div>
      </FileInput>

      <div className={style.separator} />

      <div className={style.modalFooter}>
        <div className={style.downloadButton} onClick={handleDownload}>
          <DownloadIcon />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {allowCopy && (
            <CustomButton
              text="Copy"
              handleClick={handleCopy}
              btnClass={style.btnClass}
            />
          )}

          <CustomButton
            text={"Create"}
            handleClick={handleSubmit}
            disabled={isSubmitting}
            isLoading={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;

export const convertBase64Image = (file) => {
  if (!file) return "";
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

export const fileCaseHandler = (type) => {
  switch (type) {
    case "vnd.openxmlformats-officedocument.wordprocessingml.document":
      return "docx";
    case "vnd.openxmlformats-officedocument.presentationml.presentation":
      return "pptx";
    case "vnd.ms-powerpoint":
      return "ppt";
    case "vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      return "xlsx";
    case "vnd.ms-excel":
      return "xls";
    case "plain":
      return "txt";
    case "x-zip-compressed":
      return "zip";
    case "x-matroska":
      return "mkv";
    case "x-ms-wmv":
      return "wmv";
    case "vnd.rar":
      return "rar";
    default:
      return type;
  }
};
