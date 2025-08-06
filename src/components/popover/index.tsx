import { useRef, useState, useEffect } from "react";

export default function Popover({ content, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="popover-container" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{children}</div>
      {open && <div className="popover-content">{content}</div>}
    </div>
  );
}