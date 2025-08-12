// Right Section of modal
import { useEffect, useState } from "react";
import GeneralInfo from "./general-info";
import { CustomButton } from "..";
import { reduxStore } from "../../utils/redux-store.util";
import DefaultUser from "../../assets/icons/default-user";
import localstorage from "../../utils/localstorage";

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
  const [comments, setComments] = useState([]);
  const [userDetails, setUserDetails] = useState<userProps>({
    _id: "",
    profilePicture: "",
    name: "",
  });
  useEffect(() => {
    reduxStore.dispatch({ type: "addCommentFile", payload: files });
  }, [files]);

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
      payload: [...comments, text],
    });
    setComments([...comments, text]);
    setText("");
  };

  return (
    <div className={"comment-main"}>
      <GeneralInfo
        deviceInfo={deviceInfo}
        comments={comments}
        userDetails={userDetails}
      />

      {/* <div className={"modalFooter"}>
        <div className={"downloadButton"} onClick={handleDownload}>
          <DownloadIcon />
        </div>
      </div> */}
      <div>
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            justifyContent: "flex-end",
            margin: "20px 0px",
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
  );
};

export default Comments;
