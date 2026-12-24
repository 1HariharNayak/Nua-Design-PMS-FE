import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function Dropdown({
  trigger,
  children,
  align = 'right',
  widthClass = 'w-56',
  className = '',
  onOpenChange,
  portal = false,
}) {
  const [open, setOpen] = useState(false);
  const [portalPosition, setPortalPosition] = useState({ top: 8, left: 8 });
  const containerRef = useRef(null);
  const menuRef = useRef(null);

  const updateOpen = (next) => {
    setOpen(next);
    if (onOpenChange) onOpenChange(next);
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      const insideTrigger = containerRef.current?.contains(e.target);
      const insideMenu = menuRef.current?.contains(e.target);
      if (!insideTrigger && !insideMenu) {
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

  useLayoutEffect(() => {
    if (!open || !portal) return undefined;

    const updatePosition = () => {
      const triggerRect = containerRef.current?.getBoundingClientRect();
      const menuRect = menuRef.current?.getBoundingClientRect();
      if (!triggerRect || !menuRect) return;

      const gap = 8;
      const edge = 12;
      const spaceBelow = window.innerHeight - triggerRect.bottom;
      const top = spaceBelow >= menuRect.height + gap
        ? triggerRect.bottom + gap
        : Math.max(edge, triggerRect.top - menuRect.height - gap);
      const preferredLeft = align === 'left' ? triggerRect.left : triggerRect.right - menuRect.width;
      const left = Math.min(Math.max(edge, preferredLeft), Math.max(edge, window.innerWidth - menuRect.width - edge));
      setPortalPosition({ top, left });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, portal, align]);

  const alignClass = align === 'left' ? 'left-0' : 'right-0';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {typeof trigger === 'function' ? (
        trigger({ open, toggle: () => updateOpen(!open), close: () => updateOpen(false) })
      ) : (
        <div onClick={() => updateOpen(!open)}>{trigger}</div>
      )}

      {open && (() => {
        const menu = (
          <div
            ref={menuRef}
            className={`${portal ? 'fixed z-[1000]' : `absolute ${alignClass} mt-2 z-40`} ${widthClass} bg-card border border-hairline rounded-xl shadow-lg overflow-hidden`}
            style={portal ? { top: portalPosition.top, left: portalPosition.left } : undefined}
          >
            {typeof children === 'function' ? children({ close: () => updateOpen(false) }) : children}
          </div>
        );
        return portal ? createPortal(menu, document.body) : menu;
      })()}
    </div>
  );
}

export default Dropdown;
