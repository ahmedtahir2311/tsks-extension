// const makeImg = async (base64Image) => {
//   // const url1 =
//   //   base64ToUrl(base64Image) || "http://fabricjs.com/assets/pug_small.jpg";
//   const url1 = "http://fabricjs.com/assets/pug_small.jpg";
//   console.log("url1: ", url1);
//   console.log("typeof url: ", typeof url1);
//   console.log('url.split("blob:"): ', url1.split("blob:"));
//   const url = url1.startsWith("blob:")
//     ? url1.split("blob:")[1]
//     : url1.split("blob:")[0];
//   console.log("url: ", url);

//   let imgEle = document.createElement("img");
//   imgEle.src = url;

//   // const img = await FabricImage.fromURL(url.split("blob:")[0], {
//   //   crossOrigin: "anonymous",
//   // });
//   const canvasWidth = fabricCanvas.current.width;
//   const canvasHeight = fabricCanvas.current.height;
//   const img = await FabricImage.fromURL(url, (img) => {
//     console.log("imwowg: ", img);
//     if (!img) return;
//     img.set({
//       left: 0,
//       top: 0,
//       // width: 150, height: 150,

//       scaleX: canvasWidth / img.width, // Scale to fit width
//       scaleY: canvasHeight / img.height, // Scale to fit height
//     });
//     fabricCanvas.current.add(img);
//     fabricCanvas.current.centerObject(img);
//     fabricCanvas.current.setActiveObject(img);

//     fabricCanvas.current.renderAll();
//   });
//   // const img = new FabricImage(imgEle);
//   console.log("img: ", img);

//   // const canvasWidth = fabricCanvas.current.width;
//   // const canvasHeight = fabricCanvas.current.height;
//   // var img1 = img?.set({
//   //   left: 0,
//   //   top: 0,
//   //   scaleX: canvasWidth / img.width, // Scale to fit width
//   //   scaleY: canvasHeight / img.height, // Scale to fit height
//   //   selectable: false,
//   //   evented: false,
//   //   hasControls: false,
//   // });
//   // console.log("img1: ", img1);
//   // fabricCanvas.current.add(img1);
//   // fabricCanvas.current.centerObject(img1);
//   // fabricCanvas.current.setActiveObject(img1);
// };

//    const addCircle = () => {
//       const circle = new Circle({
//         left: 150,
//         top: 150,
//         fill: "transparent",
//         stroke: selectedColor,
//         strokeWidth: 2,
//         radius: 50,
//       });
//       fabricCanvas.current.add(circle).setActiveObject(circle);
//     };

//     const addLine = () => {
//       const line = new Line([50, 50, 200, 200], {
//         stroke: selectedColor,
//         strokeWidth: 2,
//       });
//       fabricCanvas.current.add(line).setActiveObject(line);
//     };

//   const addRectangle = () => {
//     const rect = new Rect({
//       left: 100,
//       top: 100,
//       fill: "transparent",
//       stroke: selectedColor,
//       strokeWidth: 2,
//       width: 100,
//       height: 100,
//     });
//     fabricCanvas.current.add(rect).setActiveObject(rect);
//   };

//   const addArrow = () => {
//     const line = new Line([100, 100, 200, 200], {
//       stroke: selectedColor,
//       strokeWidth: 2,
//     });
//     const triangle = new Triangle({
//       left: 200,
//       top: 200,
//       width: 10,
//       height: 10,
//       fill: selectedColor,
//       angle: 90,
//     });
//     const group = new Group([line, triangle]);
//     fabricCanvas.current.add(group).setActiveObject(group);
//   };
