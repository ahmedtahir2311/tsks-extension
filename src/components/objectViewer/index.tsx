import JsonView from "@uiw/react-json-view";
import { lightTheme } from "@uiw/react-json-view/light";

function Index({ data }) {
  return (
    <JsonView value={data} style={lightTheme} {...options}>
      {/* <JsonView.Arrow
        render={({ "data-expanded": isExpanded, ...props }) => {
          const svgProps = {
            style: {
              cursor: "pointer",
              height: "1em",
              width: "1em",
              marginRight: 5,
              userSelect: "none",
            },
            fill: "var(--w-rjv-arrow-color, currentColor)",
          };
          if (!isExpanded) {
            return (
              <svg viewBox="0 0 24 24" {...svgProps}>
                <path d="M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M13,7H11V11H7V13H11V17H13V13H17V11H13V7Z" />
              </svg>
            );
          }
          return (
            <svg viewBox="0 0 24 24" {...svgProps}>
              <path d="M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M7,13H17V11H7" />
            </svg>
          );
        }}
      /> */}
    </JsonView>
  );
}

const options = {
  collapsed: true,
  enableClipboard: false,
  displayDataTypes: false,
  displayObjectSize: false,
  highlightUpdates: false,
};

export default Index;
