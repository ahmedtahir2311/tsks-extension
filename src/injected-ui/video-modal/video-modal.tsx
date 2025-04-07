// // Not used in the extension
// import { useEffect, useMemo, useRef, useState } from "react";
// import { toast } from "react-toastify";

// import { Modal, Trimmer } from "../../components";
// import { createCheck } from "../../common";

// import PlayIcon from "../../assets/icons/play-icon";
// import PauseIcon from "../../assets/icons/pause-icon";

// import { reduxStore } from "../../utils/redux-store.util";
// import { getGeneralInfo } from "../../utils/device-info";

// function VideoUI(props) {
//   return null
//   const videoRef = useRef(null);

//   const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
//   const [trimValues, setTrimValues] = useState({
//     start: 0,
//     end: 100,
//   });
//   const [duration, setDuration] = useState(0);
//   const [initialDuration, setInitialDuration] = useState(0);
//   const [isPlaying, setIsPlaying] = useState<boolean>(false);

//   const [recording, setRecording] = useState({});

//   useEffect(() => {
//     (async () => {
//       const recording = await reduxStore.getStates("recording");
//       setRecording(recording);
//     })();

//     const playPromise = videoRef.current?.play();

//     if (playPromise !== undefined) {
//       playPromise.catch(() => {
//         /* Ignore potential error */
//       });
//     }
//   }, []);

//   const handleMetadataLoaded = (event) => {
//     const videoDuration = event.target.duration;
//     if (videoDuration === Infinity) {
//       // Attempt to force the browser to seek to trigger a correct duration update
//       setTimeout(() => {
//         event.target.currentTime = Number.MAX_SAFE_INTEGER;
//       }, 100);
//     } else {
//       setInitialDuration(videoDuration);
//       setDuration(videoDuration);
//     }
//   };

//   const handleDurationChange = (event) => {
//     if (event.target.duration !== Infinity) {
//       setInitialDuration(event.target.duration);
//       setDuration(event.target.duration);
//     }
//   };

//   const togglePlayPause = () => {
//     const videoEl = videoRef.current;
//     if (videoEl.paused) {
//       videoEl.play();
//       setIsPlaying(true);
//     } else {
//       videoEl.pause();
//       setIsPlaying(false);
//     }
//   };

//   const onSubmit = async ({
//     comment,
//     file,
//     deviceInfo,
//   }: {
//     comment?: string;
//     file?: any;
//     deviceInfo?: any;
//   }) => {
//     try {
//       setIsSubmitting(true);
//       const body = {
//         type: "currentTab",
//         source: (recording as any).videoUrl,
//         duration,
//         ...(!(trimValues.start === 0 && trimValues.end === 100) && {
//           startTime: (trimValues.start * duration) / 100,
//           endTime: (trimValues.end * duration) / 100,
//         }),
//         // recStartTime: props.recStartTime,
//         // recEndTime: props.recEndTime,
//         // pauseTimes: props.pauseTimes,
//         // resumeTimes: props.resumeTimes,
//         ...(comment ? { comment } : {}),
//         ...(file?.length ? { file } : {}),
//         ...(deviceInfo ? { deviceInfo } : {}),
//       };

//       // Make API call to check checks
//       const { resp }: any = await createCheck(); //body
//       if (resp.data.msg) {
//         toast.success(resp.data.msg);
//         closeHandler();
//       } else if (resp.data.error) {
//         // console.error(resp.data.error);
//       }
//     } catch (error) {
//       // console.error("Submit error:", error);
//       toast.error(error?.message);
//     }
//     setIsSubmitting(false);
//   };

//   const downloadVideo = () => {
//     const link = document.createElement("a");
//     link.href = (recording as any).videoUrl;
//     link.download = "downloaded_video.mp4";
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const handleMessage = async (message, sender, sendResponse) => {
//     if (message.action === "submitVideo") {
//       const deviceInfo = await getGeneralInfo();
//       onSubmit({ comment: "", file: [], deviceInfo });
//     }
//   };

//   useEffect(() => {
//     chrome.runtime.onMessage.addListener(handleMessage);
//     return () => chrome.runtime.onMessage.removeListener(handleMessage);
//   }, []);

//   useEffect(() => {
//     const trimPercent = (trimValues.end - trimValues.start) / 100;

//     const newSeconds = trimPercent * initialDuration;

//     setDuration(newSeconds);
//   }, [trimValues]);

//   const closeHandler = async () => {
//     try {
//     } catch {}

//     props.reset();
//   };

//   const durationTime = useMemo(
//     () => formatTime(duration.toFixed(2)),
//     [duration]
//   );

//   return (
//     <div className='crosscheck-modal' style={{ position: "relative" }}>
//       <Modal
//         isModalOpen={true}
//         handleClose={closeHandler}
//         handleCreate={onSubmit}
//         isSubmitting={isSubmitting}
//         handleDownload={downloadVideo}
//         allowCopy={false}
//         handleCopy={() => null}
//         allowComments
//       >
//         <div className={"videoContainer"}>
//           <video
//             ref={videoRef}
//             onLoadedMetadata={handleMetadataLoaded}
//             onDurationChange={handleDurationChange}
//             onClick={togglePlayPause}
//             onEnded={() => {
//               setIsPlaying(false);
//             }}
//           >
//             <source src={(recording as any).videoUrl} type='video/mp4' />
//           </video>
//         </div>
//         <div>
//           <p className={"duration"}>{durationTime}</p>
//           <div className={"flexClass"}>
//             <button onClick={togglePlayPause} className={"btnClass"}>
//               {Boolean(isPlaying) ? <PauseIcon /> : <PlayIcon />}
//             </button>
//             <Trimmer
//               duration={duration}
//               videoRef={videoRef}
//               onTrimUpdate={setTrimValues}
//               currentTime={videoRef?.current?.currentTime || 0}
//               updateCurrentTime={(time) => {
//                 videoRef.current.currentTime = time;
//               }}
//               type='video'
//             />
//           </div>
//         </div>
//       </Modal>
//     </div>
//   );
// }

// export default VideoUI;

// function formatTime(seconds) {
//   const minutes = Math.floor(seconds / 60);
//   const remainingSeconds = seconds % 60;
//   if (minutes === 0) return `${remainingSeconds.toFixed(1)} seconds`;
//   return `${minutes} minutes ${remainingSeconds.toFixed(1)} seconds`;
// }
