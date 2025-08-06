import { useEffect, useState } from "react";

import localStorage from "../../../utils/localstorage";
import useDeviceInfo from "../../../hooks/use-deviceInfo";
import Popover from "../../popover";
import { getProjects } from "../../../api/v1/api-services";
import { getCheckTags } from "../../../api/v1/api-services";
import useCaptured from "../../../hooks/use-captured";

const GeneralInfo = ({ deviceInfo, userDetails }) => {
  const { handleGetProjects, handleGetCheckTags } = useCaptured();
  const [isPublic, setIsPublic] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [projects, setProjects] = useState([]);
  const [checkTags, setCheckTags] = useState([]);
  const [title, setTitle] = useState("");
  const { deviceInfo: fromDeviceInfo } = useDeviceInfo();

  const getDomainName = (url) => {
    try {
      const { hostname } = new URL(url);
      return hostname;
    } catch {
      return "";
    }
  };

  useEffect(() => {
    const getProjects = async () => {
      const res = await handleGetProjects();

      setProjects(res.data?.data?.allProjects);
    };
    const getCheckTags = async () => {
      const res = await handleGetCheckTags();
      setCheckTags(res);
    };
    getProjects();
    getCheckTags();
  }, []);

  const handleTagClick = (tag) => {
    if (selectedTags.some((t) => t._id === tag._id)) {
      setSelectedTags(selectedTags.filter((t) => t._id !== tag._id));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  return (
    <>
      <div className={"generalDiv"}>
        hellos d world
        <input
          type="text"
          value={title || getDomainName(deviceInfo?.url)}
          className="titleInput"
          onChange={(e) => setTitle(e.target.value)}
        />
        <div style={{ background: "#F3F3F3", padding: "3px" }}>
          {deviceInfo?.url}
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ marginRight: "8px" }}>Public/Private</div>
          <div>
            <label className="PublicSwitch">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={() => setIsPublic(!isPublic)}
              />
              <span className="PublicSlider PublicRound"></span>
            </label>
          </div>
        </div>
        <div>
          <Popover
            content={
              <div>
                <div style={{ background: "#FEFEFE" }}>
                  <div>+ Assign Project</div>
                  <div className="popoverInput">
                    <input type="text" placeholder="Search Project" />
                  </div>
                </div>
                <div style={{ margin: "4px auto" }}>
                  Select an option or create one
                </div>
                {projects?.map((project) => (
                  <div key={project._id} onClick={() => setSelectedProject(project)}>
                    <div
                      style={{
                        borderBottom: "1px solid #E0E0E0",
                        padding: "4px",
                        fontSize: "13px",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      {project?.name}
                      {selectedProject?._id === project._id && (
                        <div>selected</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            }
          >
            {selectedProject ? selectedProject : "+ Assign Project"}
          </Popover>
        </div>
        <div>
          <Popover
            content={
              <div className="tag-popover">
                <p className="label">Select an option or create one</p>
                {/* <div className="chips">
                  {checkTags?.map((tag) => {
                    const isSelected = selectedTags.some(
                      (t) => t._id === tag._id
                    );
                    return (
                      <div
                        key={tag._id}
                        className={`tag-chip ${isSelected ? "selected" : ""}`}
                        // onClick={() => handleTagClick(tag)}
                      >
                        {tag.name}
                      </div>
                    );
                  })}
                </div> */}
              </div>
            }
          >
            {selectedTags.length > 0
              ? selectedTags.map((tag) => tag).join(", ")
              : "Add Tags"}
          </Popover>
        </div>
      </div>
    </>
  );
};

export default GeneralInfo;

type deviceProps = {
  url: string;
  device: string;
  browser: string;
  viewPortSize: string;
  networkSpeed: string;
};
