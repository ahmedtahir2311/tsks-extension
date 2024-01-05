import JsonView from "@uiw/react-json-view";
import { lightTheme } from "@uiw/react-json-view/light";

function ObjectViewer({ data }) {
  return <JsonView value={data} style={lightTheme} {...options}></JsonView>;
}

const options = {
  collapsed: true,
  enableClipboard: false,
  displayDataTypes: false,
  displayObjectSize: false,
  highlightUpdates: false,
};

export default ObjectViewer;
