import accepts from "attr-accept";

///////////////////////////////////////////////////

export const convertBase64Image = (file) => {
  if (!file) return "";
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64Result = reader.result;
      const mimeType = file.type || "video/x-matroska"; // Default to 'video/x-matroska' for MKV files
      const base64Data = base64Result
        .toString()
        .replace(/^data:application\/octet-stream/, `data:${mimeType}`);
      resolve(base64Data);
    };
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

export function isFileSizeAllowed(file, maxSize, minSize) {
  if (isDefined(file.size)) {
    if (isDefined(minSize) && isDefined(maxSize)) {
      if (file.size > maxSize) return [false, getTooLargeRejectionErr(maxSize)];
      if (file.size < minSize) return [false, getTooSmallRejectionErr(minSize)];
    } else if (isDefined(minSize) && file.size < minSize)
      return [false, getTooSmallRejectionErr(minSize)];
    else if (isDefined(maxSize) && file.size > maxSize)
      return [false, getTooLargeRejectionErr(maxSize)];
  }
  return [true, null];
}

export function isFileTypeAccepted(file, accept) {
  const acceptAttr = acceptPropAsAcceptAttr(accept);
  const isAcceptable =
    file.type === "application/x-moz-file" || accepts(file, acceptAttr);
  return [
    isAcceptable,
    isAcceptable ? null : getInvalidTypeRejectionErr(acceptAttr),
  ];
}

export const getInvalidTypeRejectionErr = (accept) => {
  accept = Array.isArray(accept) && accept.length === 1 ? accept[0] : accept;
  const messageSuffix = Array.isArray(accept)
    ? `one of ${accept.join(", ")}`
    : accept;
  return {
    code: "FILE_INVALID_TYPE",
    message: `File type must be ${messageSuffix}`,
  };
};

export const getTooLargeRejectionErr = (maxSize) => {
  return {
    code: "FILE_TOO_LARGE",
    message: `File is larger than ${maxSize} ${
      maxSize === 1 ? "byte" : "bytes"
    }`,
  };
};

export const getTooSmallRejectionErr = (minSize) => {
  return {
    code: "FILE_TOO_SMALL",
    message: `File is smaller than ${minSize} ${
      minSize === 1 ? "byte" : "bytes"
    }`,
  };
};

export function isMIMEType(v) {
  return (
    v === "audio/*" ||
    v === "video/*" ||
    v === "image/*" ||
    v === "text/*" ||
    /\w+\/[-+.\w]+/g.test(v)
  );
}

export function isExt(v) {
  return /^.*\.[\w]+$/.test(v);
}

export function acceptPropAsAcceptAttr(accept) {
  if (isDefined(accept)) {
    return (
      Object.entries(accept)
        .reduce((a, [mimeType, ext]) => [...a, mimeType, ...(ext as any)], [])
        //NOTE: Silently discard invalid entries as pickerOptionsFromAccept warns about these
        .filter((v) => isMIMEType(v) || isExt(v))
        .join(",")
    );
  }

  return undefined;
}

function isDefined(value) {
  return value !== undefined && value !== null;
}
