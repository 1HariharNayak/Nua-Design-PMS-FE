import { useEffect, useRef, useState } from 'react';

export function Dropdown({
  trigger,
  children,
  align = 'right',
  widthClass = 'w-56',
  className = '',
  onOpenChange,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const updateOpen = (next) => {
    setOpen(next);
    if (onOpenChange) onOpenChange(next);
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        updateOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        updateOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const alignClass = align === 'left' ? 'left-0' : 'right-0';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {typeof trigger === 'function' ? (
        trigger({ open, toggle: () => updateOpen(!open), close: () => updateOpen(false) })
      ) : (
        <div onClick={() => updateOpen(!open)}>{trigger}</div>
      )}

      {open && (
        <div
          className={`absolute ${alignClass} mt-2 ${widthClass} bg-card border border-hairline rounded-xl shadow-lg z-40 overflow-hidden`}
        >
          {typeof children === 'function' ? children({ close: () => updateOpen(false) }) : children}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
