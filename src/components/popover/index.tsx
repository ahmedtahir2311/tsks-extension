import { useRef, useState, useEffect } from "react";

export default function Popover({ children, content }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // useEffect(() => {
  //   const handleClickOutside = (e: MouseEvent) => {
  //     if (ref.current && !ref.current.contains(e.target as Node)) {
  //       setOpen(false);
  //     }
  //   };
  //   document.addEventListener("mousedown", handleClickOutside);
  //   return () => document.removeEventListener("mousedown", handleClickOutside);
  // }, []);

  return (
    <div className="popover-container" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{children}</div>
      {open && <div className="popover-content">{content}</div>}
    </div>
  );
}