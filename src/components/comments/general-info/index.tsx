import { useEffect, useState, useRef } from 'react';

import Popover from '../../popover';
import useCaptured from '../../../hooks/use-captured';
import { reduxStore } from '../../../utils/redux-store.util';
import DefaultUser from '../../../assets/icons/default-user';
import Tooltip from '../../tooltip';
import chromeLocalstorage from '../../../utils/localstorage';
import { ImageIcon } from 'lucide-react';
import styles from './general.module.scss';

const GeneralInfo = ({ deviceInfo, comments, userDetails }) => {
  const {
    handleGetProjects,
    handleGetCheckTags,
    handleAddProject,
    handleAddTag,
  } = useCaptured();
  const [isPublic, setIsPublic] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [searchProject, setSearchProject] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [projects, setProjects] = useState([]);
  const [checkTags, setCheckTags] = useState([]);
  const [title, setTitle] = useState(null);
  const [searchTag, setSearchTag] = useState('');
  const [isUrlOverflowing, setIsUrlOverflowing] = useState(false);
  const [settings, setSettings] = useState(null);
  const [isProjectsLoading, setIsProjectsLoading] = useState(true);
  const [isTagsLoading, setIsTagsLoading] = useState(true);
  const urlRef = useRef(null);
  const getDomainName = (url) => {
    try {
      const { hostname } = new URL(url);
      return hostname;
    } catch {
      return '';
    }
  };

  useEffect(() => {
    const getProjects = async () => {
      try {
        setIsProjectsLoading(true);
        const res = await handleGetProjects();
        setProjects(res?.data?.data?.allProjects || []);
      } catch (error) {
        console.error('Error fetching projects:', error);
        setProjects([]);
      } finally {
        setIsProjectsLoading(false);
      }
    };
    const getCheckTags = async () => {
           try {
        setIsTagsLoading(true);
        const res = await handleGetCheckTags();
        setCheckTags(res?.data?.data || []);
      } catch (error) {
        console.error('Error fetching tags:', error);
        setCheckTags([]);
      } finally {
        setIsTagsLoading(false);
      }
    };
    const getSettings = async () => {
      const settings: any = (await chromeLocalstorage.get('settings')) || {};
      setSettings(settings);
      setIsPublic(settings?.linkType === 'Public');
    };
    getSettings();
    getProjects();
    getCheckTags();
  }, []);

  useEffect(() => {
    const checkOverflow = () => {
      if (urlRef?.current) {
        const isOverflowing =
          urlRef?.current?.scrollWidth > urlRef?.current?.clientWidth;
        setIsUrlOverflowing(isOverflowing);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);

    return () => {
      window.removeEventListener('resize', checkOverflow);
    };
  }, [deviceInfo?.url]);

  const addProject = async () => {
    const res = await handleAddProject({ name: searchProject });
    setProjects([res?.data?.newProject, ...projects]);
    setSearchProject('');
  };

  const addTag = async () => {
    const res = await handleAddTag({ name: searchTag });
    setCheckTags([res.data?.checkTag, ...checkTags]);
    setSearchTag('');
  };

  const handleAddProjectToStore = (proj) => {
    setSelectedProject(proj);
    reduxStore.dispatch({ type: 'assignProject', payload: proj._id });
  };

  const handleAddTagToStore = (tag) => {
    if (selectedTags.some((t) => t._id === tag._id)) {
      const finalTags = selectedTags.filter((t) => t._id !== tag._id);
      setSelectedTags(finalTags);
      const tagIds = finalTags.map((t) => t._id);
      reduxStore.dispatch({ type: 'assignTag', payload: tagIds });
    } else {
      setSelectedTags([...selectedTags, tag]);
      const tagIds = [...selectedTags, tag].map((t) => t._id);

      reduxStore.dispatch({
        type: 'assignTag',
        payload: tagIds,
      });
    }
  };

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    reduxStore.dispatch({ type: 'assignTitle', payload: e.target.value });
  };

  const handleIsPublic = (isPublic) => {
    setIsPublic(isPublic);
    reduxStore.dispatch({ type: 'assignIsPublic', payload: isPublic });
    chromeLocalstorage.set('settings', {
      ...settings,
      linkType: isPublic ? 'Public' : 'Private',
    });
  };

  return (
    <>
      <div className={'generalDiv'}>
        <input
          type="text"
          value={title ?? getDomainName(deviceInfo?.url)}
          className="titleInput"
          onChange={handleTitleChange}
        />
        {isUrlOverflowing ? (
          <Tooltip
            text={deviceInfo?.url}
            style={{
              maxWidth: '100%',
              padding: '8px',
              marginTop: '4px',
              whiteSpace: 'normal',
              overflowWrap: 'break-word',
              top: '100%',
              height: 'min-content',
            }}
          >
            <div
              ref={urlRef}
              style={{
                background: '#F3F3F3',
                padding: '3px',
                color: '#8B909A',
                borderRadius: '3px',
                fontWeight: '300',
                maxWidth: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {deviceInfo?.url}
            </div>
          </Tooltip>
        ) : (
          <div
            ref={urlRef}
            style={{
              background: '#F3F3F3',
              padding: '3px',
              color: '#8B909A',
              borderRadius: '3px',
              fontWeight: '300',
              maxWidth: '100%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
            onClick={() => {
              navigator.clipboard.writeText(deviceInfo?.url);
            }}
          >
            {deviceInfo?.url}
          </div>
        )}
        <div style={{ display: 'flex' }}>
          <div style={{ marginRight: '20px' }}>Public</div>
          <div>
            <label className="PublicSwitch">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={() => handleIsPublic(!isPublic)}
              />
              <span className="PublicSlider PublicRound"></span>
            </label>
          </div>
        </div>
        <div>
          <Popover
            content={
              <div>
                <div
                  style={{
                    background: '#F3F3F3',
                    padding: '4px 8px',
                    borderTopLeftRadius: '10px',
                    borderTopRightRadius: '10px',
                  }}
                >
                  <div style={{ marginBottom: '4px' }}>+ Assign Project</div>
                  <div className="popoverInput">
                    <input
                      type="text"
                      placeholder="Search Project"
                      onChange={(e) => {
                        if (
                          e.target.value?.length <= searchProject?.length ||
                          searchProject?.length < 16
                        ) {
                          setSearchProject(e.target.value);
                        }
                      }}
                      value={searchProject}
                    />
                  </div>
                </div>
                <div
                  style={{
                    maxHeight: '200px',
                    overflowY: 'auto',
                    padding: '4px 8px',
                  }}
                >
                  <div style={{ margin: '4px auto', color: '#8B909A' }}>
                    Select an option or create one
                  </div>
                 {isProjectsLoading ? (
                    <div>Loading</div>
                  ) : projects?.length > 0 ? (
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
                              if (e.key === 'Enter') {
                                handleAddProjectToStore(project);
                              }
                            }}
                          >
                            <div
                              style={{
                                borderBottom: '1px solid #E0E0E0',
                                padding: '7px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'space-between',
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
                   <div>No record found</div>
                  )}
                </div>
              </div>
            }
          >
            <div>
              {selectedProject
                ? `Project > ${selectedProject?.name}`
                : '+ Assign Project'}
            </div>
          </Popover>
        </div>
        <div>
          <Popover
            content={
              <div>
                <div
                  style={{
                    background: '#F3F3F3',
                    padding: '4px 8px',
                    borderTopLeftRadius: '10px',
                    borderTopRightRadius: '10px',
                  }}
                >
                  <div style={{ marginBottom: '4px' }}>+ Assign Tags</div>
                  <div className="popoverInput">
                    <input
                      type="text"
                      placeholder="Search Tag"
                      onChange={(e) => {
                        if (
                          e.target.value?.length <= searchTag?.length ||
                          searchTag?.length < 16
                        ) {
                          setSearchTag(e.target.value);
                        }
                      }}
                      value={searchTag}
                    />
                  </div>
                </div>
                <div
                  style={{
                    maxHeight: '200px',
                    overflowY: 'auto',
                    padding: '4px 8px',
                  }}
                >
                  <p
                    style={{
                      fontSize: '8px',
                      color: '#8B909A',
                      fontWeight: '300',
                      marginBottom: '8px',
                    }}
                  >
                    Select an option or create one
                  </p>
                  <div className="chips">
                    {isTagsLoading ? (
                      <div>loading</div>
                    ) : checkTags?.length > 0 ? (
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
                                className={`tag-chip ${isSelected ? 'selected' : ''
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
                            display: 'flex',
                            gap: '4px',
                            margin: '4px 0px',
                          }}
                        >
                          <div>{'Add '}</div>
                          <div className={`tag-chip`}>{searchTag}</div>
                        </div>
                      )
                    ) : (
                       <div>No record found</div>
                    )}
                  </div>
                </div>
              </div>
            }
          >
            <div style={{ display: 'flex', gap: '4px' }}>
              {selectedTags?.length > 0 ? (
                <>
                  {selectedTags.slice(0, 2).map((tag) => (
                    <div className="tag-chip" key={tag._id || tag.name}>
                      {tag?.name}
                    </div>
                  ))}
                  {selectedTags?.length > 2 && (
                    <div style={{ fontSize: '8px', color: '#2A2C33' }}>
                      + {selectedTags?.length - 2} more
                    </div>
                  )}
                </>
              ) : (
                '+ Add Tags'
              )}
            </div>
          </Popover>
        </div>
        <div
          style={{
            marginTop: '2px',
            borderTop: '1px solid #E0E0E0',
            paddingTop: '2px',
            maxHeight: '360px',
            overflowY: 'auto',
            overflowX: 'hidden',
          }}
        >
          {comments?.map((eachComment, index) => (
            <div className="comment-card" key={index}>
              <div className={'userInfo_container'}>
                {userDetails?.profilePicture ? (
                  <img
                    src={userDetails?.profilePicture}
                    alt=""
                    className={'logo2'}
                  />
                ) : (
                  <span>
                    <DefaultUser />
                  </span>
                )}
              </div>
              <div className="content">
                <div className="header">
                  <span className="name">{userDetails?.name || 'User'}</span>
                </div>
                <p className="message">{eachComment?.comment}</p>
                {eachComment?.file?.length > 0 && (
                  <div className={'files'}>
                    {eachComment?.file?.map((eachFile: any) => (
                      <div className={'file-preview'} key={eachFile?.id}>
                        <div className={'file-thumbnail'}>
                          <img
                            src={eachFile?.fileUrl}
                            alt={eachFile?.fileName}
                            className={'thumbnail-image'}
                            onError={(e) => {
                              // Fallback to icon if image fails to load
                              const target =
                                e.currentTarget as HTMLImageElement;
                              const fallback =
                                target.nextElementSibling as HTMLElement;
                              target.style.display = 'none';
                              if (fallback) fallback.style.display = 'flex';
                            }}
                          />
                          <div
                            className={styles['fallback-icon']}
                            style={{ display: 'none' }}
                          >
                            <ImageIcon size={20} color="#2A2C33" />
                          </div>
                        </div>
                        <div className={'file-name'}>{eachFile?.fileName}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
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
