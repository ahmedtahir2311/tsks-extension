import { useEffect, useState } from "react";

import useDeviceInfo from "../../../hooks/use-deviceInfo";
import Popover from "../../popover";
import useCaptured from "../../../hooks/use-captured";
import { reduxStore } from "../../../utils/redux-store.util";

const GeneralInfo = ({ deviceInfo }) => {
  const {
    handleGetProjects,
    handleGetCheckTags,
    handleAddProject,
    handleAddTag,
  } = useCaptured();
  const [isPublic, setIsPublic] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [searchProject, setSearchProject] = useState("");
  console.log("searchProject", searchProject);
  const [selectedTags, setSelectedTags] = useState([]);
  const [projects, setProjects] = useState([]);
  const [checkTags, setCheckTags] = useState([]);
  console.log("checkTags", checkTags);
  const [title, setTitle] = useState("");
  const [searchTag, setSearchTag] = useState("");
  console.log("selectedProject", selectedProject);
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
      setCheckTags(res?.data?.data);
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

  const addProject = async () => {
    const res = await handleAddProject({ name: searchProject });
    console.log("res from add project", res);
    setProjects([...projects, res.data?.newProject]);
  };

  const addTag = async () => {
    const res = await handleAddTag({ name: searchTag });
    setCheckTags([...checkTags, res.data?.data]);
  };

  const handleAddProjectToStore = (proj) => {
    setSelectedProject(proj);
    reduxStore.dispatch({ type: "assignProject", payload: proj._id });
  };

  const handleAddTagToStore = (tag) => {
    if (selectedTags.some((t) => t._id === tag._id)) {
      const finalTags = selectedTags.filter((t) => t._id !== tag._id);
      setSelectedTags(finalTags);
      const tagIds = finalTags.map((t) => t._id);
      reduxStore.dispatch({ type: "assignTag", payload: tagIds });
    } else {
      setSelectedTags([...selectedTags, tag]);
      const tagIds = [...selectedTags, tag].map((t) => t._id);

      reduxStore.dispatch({
        type: "assignTag",
        payload: tagIds,
      });
    }
  };

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    reduxStore.dispatch({ type: "assignTitle", payload: e.target.value });
  };

  return (
    <>
      <div className={"generalDiv"}>
        <input
          type="text"
          value={title || getDomainName(deviceInfo?.url)}
          className="titleInput"
          onChange={handleTitleChange}
        />
        <div
          style={{
            background: "#F3F3F3",
            padding: "3px",
            color: "#8B909A",
            borderRadius: "3px",
            width: "max-content",
            fontWeight: "300",
          }}
        >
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
                <div style={{ background: "#F3F3F3", padding: "4px 8px" }}>
                  <div style={{ marginBottom: "4px" }}>+ Assign Project</div>
                  <div className="popoverInput">
                    <input
                      type="text"
                      placeholder="Search Project"
                      onChange={(e) => setSearchProject(e.target.value)}
                    />
                  </div>
                </div>
                <div
                  style={{
                    maxHeight: "200px",
                    overflowY: "scroll",
                    padding: "2px 8px",
                  }}
                >
                  <div style={{ margin: "4px auto", color: "#8B909A" }}>
                    Select an option or create one
                  </div>
                  {projects.length > 0 ? (
                    projects?.filter((project) =>
                      project.name.includes(searchProject)
                    ).length > 0 ? (
                      projects
                        ?.filter((project) =>
                          project.name.includes(searchProject)
                        )
                        ?.map((project) => (
                          <div
                            key={project._id}
                            onClick={() => handleAddProjectToStore(project)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleAddProjectToStore(project);
                              }
                            }}
                          >
                            <div
                              style={{
                                borderBottom: "1px solid #E0E0E0",
                                padding: "7px",
                                fontSize: "11px",
                                cursor: "pointer",
                                display: "flex",
                                justifyContent: "space-between",
                              }}
                            >
                              {project?.name}
                              {selectedProject?._id === project?._id && (
                                <div>selected</div>
                              )}
                            </div>
                          </div>
                        ))
                    ) : (
                      <div onClick={addProject}>Add {searchProject}</div>
                    )
                  ) : (
                    <div>Loading</div>
                  )}
                </div>
              </div>
            }
          >
            <div>
              {selectedProject
                ? `Project > ${selectedProject?.name}`
                : "+ Assign Project"}
            </div>
          </Popover>
        </div>
        <div>
          <Popover
            content={
              <div>
                <div style={{ background: "#F3F3F3", padding: "4px 8px" }}>
                  <div style={{ marginBottom: "4px" }}>+ Assign Tags</div>
                  <div className="popoverInput">
                    <input
                      type="text"
                      placeholder="Search Tag"
                      onChange={(e) => setSearchTag(e.target.value)}
                    />
                  </div>
                </div>
                <div
                  style={{
                    maxHeight: "200px",
                    overflowY: "scroll",
                    padding: "2px 8px",
                  }}
                >
                  <p
                    style={{
                      fontSize: "8px",
                      color: "#8B909A",
                      fontWeight: "300",
                      marginBottom: "8px",
                    }}
                  >
                    Select an option or create one
                  </p>
                  <div className="chips">
                    {checkTags.length > 0 ? (
                      checkTags?.filter((tag) => tag.name.includes(searchTag))
                        ?.length > 0 ? (
                        checkTags
                          ?.filter((tag) => tag.name.includes(searchTag))
                          ?.map((tag) => {
                            const isSelected = selectedTags.some(
                              (t) => t._id === tag._id
                            );
                            return (
                              <div
                                key={tag._id}
                                className={`tag-chip ${
                                  isSelected ? "selected" : ""
                                }`}
                                onClick={() => handleAddTagToStore(tag)}
                                role="button"
                                tabIndex={0}
                              >
                                {tag.name}
                              </div>
                            );
                          })
                      ) : (
                        <div
                          onClick={addTag}
                          style={{
                            display: "flex",
                            gap: "4px",
                            margin: "4px 0px",
                          }}
                        >
                          <div>{"Add "}</div>
                          <div className={`tag-chip`}>{searchTag}</div>
                        </div>
                      )
                    ) : (
                      <div>loading</div>
                    )}
                  </div>
                </div>
              </div>
            }
          >
            <div style={{ display: "flex", gap: "4px" }}>
              {selectedTags.length > 0
                ? selectedTags.map((tag) => (
                    <div className={`tag-chip`}>{tag?.name}</div>
                  ))
                : "+ Add Tags"}
            </div>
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
