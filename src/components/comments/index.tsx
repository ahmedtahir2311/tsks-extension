// Right Section of modal
import { useEffect, useState } from "react";
import GeneralInfo from "./general-info";
import { CustomButton } from "..";
import { reduxStore } from "../../utils/redux-store.util";
import DefaultUser from "../../assets/icons/default-user";
import localstorage from "../../utils/localstorage";
import AttachFile from "../../assets/icons/attach-file";
import FileInput from "../file-input";
import NewCrossIcon from "../../assets/icons/new-cross-icon";
import { Check, DownloadIcon, X } from "lucide-react";

type userProps = {
  _id: string;
  profilePicture: string;
  name: string;
};
const Comments = ({
  handleDownload,
  allowCopy,
  isSubmitting,
  handleCopy,
  handleCreate,
  deviceInfo,
}) => {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  console.log("files",files)
  const [comments, setComments] = useState([]);
  const [userDetails, setUserDetails] = useState<userProps>({
    _id: "",
    profilePicture: "",
    name: "",
  });

  const onFileChangeHandler = async (e) => {
    try {
      setFiles((pre) => [...pre, ...e.acceptedFiles]);
      // reduxStore.dispatch({
      //   type: "addCommentFile",
      //   payload: [...files, ...e.acceptedFiles],
      // });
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

  useEffect(() => {
    (async () => {
      const settings: any = await localstorage.get("settings");
      setUserDetails({
        _id: settings?.userId?._id,
        profilePicture: settings?.userId?.profilePicture,
        name: settings?.userId?.firstName + " " + settings?.userId?.lastName,
      });
    })();
  }, []);

  const textChangeHandler = (e) => {
    setText(e.target.value);
  };

  const handleCreateComment = () => {
    reduxStore.dispatch({
      type: "addCommentText",
      payload: [...comments, { comment: text, file: files }],
    });
    setComments([...comments, { comment: text, file: files }]);
    setText("");
    setFiles([]);
  };

  return (
    <div className={"comment-main"}>
      <GeneralInfo
        deviceInfo={deviceInfo}
        comments={comments}
        userDetails={userDetails}
      />
      <div>
        <div>
          <div className={"comment-files"}>
            {files?.map((x) => {
              return (
                <div key={x.id} className="comment-textWrapper">
                  <Check size={12} color="#2A2C33" />
                  <p className={"comment-textSm"}>{x.fileName}</p>
                  <div
                    className="comment-fileRemove"
                    onClick={() => {
                      onFileRemove(x.id);
                    }}
                  >
                    <X size={12} color="#2A2C33" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className={"commentDiv"}>
          <div className={"userInfo_container"}>
            {userDetails?.profilePicture ? (
              <img
                src={userDetails?.profilePicture}
                alt=""
                className={"logo2"}
              />
            ) : (
              <span>
                <DefaultUser />
              </span>
            )}
          </div>

          <textarea
            placeholder="Add a comment"
            onChange={textChangeHandler}
            value={text}
            className={"commentTextarea"}
          />
          <button
            type="submit"
            onClick={handleCreateComment}
            disabled={isSubmitting}
            className={"commentBtn"}
            style={{
              background: text ? "#e25e3e" : "#BDBDBD",
            }}
          >
            Comment
          </button>
        </div>
        <div className={"comment-file-input"}>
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: "36px",
              borderRadius: "24px",
            }}
          >
            <CustomButton
              text={"Create and copy link"}
              handleClick={(e) => {
                handleCreate(e);
                if (allowCopy) {
                  handleCopy(e);
                }
              }}
              disabled={isSubmitting}
              isLoading={isSubmitting}
              btnClass={"createBtn"}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comments;
