import React, { useEffect, useState } from "react";

import { useDropzone } from "react-dropzone";
import {  
  convertBase64Image,
  fileCaseHandler,
  isFileSizeAllowed,
  isFileTypeAccepted,
} from "../../utils/file-handler-util";

import { toast } from "react-toastify";

const FileInput = ({
  label,
  wrapperClass,
  onChangeHandler,

  labelClass,
  children,
  multiple = false,
  accept,
  maxSize = 5 * 1024 * 1024,
}: {
  label?: any;
  wrapperClass?: any;
  onChangeHandler?: any;
  labelClass?: any;
  children: any;
  dataCy?: any;
  multiple?: boolean;
  accept?: any;
  maxSize?: number;
}) => {
  const onDrop = async (acceptedFiles, rejectedFiles) => {
    let filteredRejectedFiles = [];
    for (const file of rejectedFiles) {
      if (file) {
        filteredRejectedFiles.push({
          file: file.file,
          error: file?.errors?.[0]?.message,
        });
        return toast.error(
          file?.errors[0]?.code === "file-too-large"
            ? '"File size exceeds the 5 MB limit. Please upload a smaller file'
            : file?.errors[0]?.code === "file-invalid-type"
            ? "Invalid File Type."
            : file?.errors[0]?.Message || "Network Error"
        );
      }
    }

    let filteredAcceptedFiles = [];

    for (const file of acceptedFiles) {
      const base64 = await convertBase64Image(file);
      const type = fileCaseHandler(file.type.split("/")[1]);

      //gererate a Random
      const id = `${Date.now()}_${Math.floor(Math.random() * 10000000000)}`;

      filteredAcceptedFiles.push({
        id,
        fileName: file.name.split(".")[0],
        fileType: type
          ? type
          : (file?.name?.split(".").pop() || "").toLowerCase(),
        size: (file.size / (1024 * 1024))?.toFixed(2),
        fileUrl: base64,
      });
    }

    onChangeHandler({
      rejectedFiles: filteredRejectedFiles,
      acceptedFiles: filteredAcceptedFiles,
    });
  };

  const onPaste = async (event) => {
    const acceptedFiles = [];
    const rejectedFiles = [];

    const clipboardItems = event.clipboardData.items;

    for (let i = 0; i < clipboardItems.length; i++) {
      const item = clipboardItems[multiple ? i : 0];

      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file?.type) {
          const [fileTypeAllowed, fileTypeAllowedError] = isFileTypeAccepted(
            file,
            accept
          );
          const [isFileInSize, isFileInSizeError] = isFileSizeAllowed(
            file,
            maxSize,
            false
          );

          if (fileTypeAllowed && isFileInSize) {
            acceptedFiles.push(file);
          } else {
            rejectedFiles.push({
              file,
              errors: [fileTypeAllowedError, isFileInSizeError],
            });
          }
        }
      }
    }

    onDrop(
      acceptedFiles ? (multiple ? acceptedFiles : [acceptedFiles[0]]) : [],
      rejectedFiles ? (multiple ? rejectedFiles : [rejectedFiles[0]]) : []
    );
  };

  const { getRootProps, getInputProps } = useDropzone({
    maxSize,
    multiple,
    onDrop,
    accept,
  });

  useEffect(() => {
    document.addEventListener("paste", (e) => {
      onPaste(e);
    });
  }, []);

  return (
    <>
      {label && (
        <div className={labelClass}>
          <span>{label}</span>
        </div>
      )}

      <div className={wrapperClass}>
        <div {...getRootProps()}>
          <input {...getInputProps()} />
          {children}
        </div>
      </div>
    </>
  );
};

export default FileInput;
