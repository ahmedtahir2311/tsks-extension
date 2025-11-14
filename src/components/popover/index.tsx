import { useState, useEffect, useRef } from 'react';

export default function Popover({ content, children }) {
  const [open, setOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      const path = e.composedPath(); // works in shadow DOM
      if (!path.includes(popoverRef.current)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClick, true);
    return () => window.removeEventListener('mousedown', handleClick, true);
  }, []);

  return (
    <div
      className="popover-container"
      style={{ cursor: 'pointer' }}
      ref={popoverRef}
    >
      <div onClick={() => setOpen((o) => !o)}>{children}</div>
      {open && <div className="popover-content">{content}</div>}
    </div>
  );
}
