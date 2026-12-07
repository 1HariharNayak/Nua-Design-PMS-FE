import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  width = 'max-w-xl',
  footer,
}) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();
  const subtitleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    const handleClose = () => {
      if (isOpen) onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
    };
  }, [isOpen, onClose]);

  const isOutside = (e, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={subtitle ? subtitleId : undefined}
      onPointerDown={(e) => {
        if ('closedBy' in HTMLDialogElement.prototype) return;
        if (dialogRef.current) pressedOutsideRef.current = isOutside(e, dialogRef.current);
      }}
      onPointerUp={(e) => {
        if ('closedBy' in HTMLDialogElement.prototype) return;
        if (dialogRef.current && pressedOutsideRef.current && isOutside(e, dialogRef.current)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      className={`my-0 mr-0 ml-auto h-dvh max-h-dvh w-full ${width} bg-card text-ink border-l border-hairline shadow-2xl p-0 backdrop:bg-[var(--color-backdrop)] open:flex open:flex-col overflow-hidden`}
    >
      <div className="flex items-start justify-between px-6 py-4 border-b border-divider bg-canvas/60 shrink-0">
        <div className="min-w-0 pr-4">
          {title && (
            <h1 id={titleId} className="text-base font-bold text-ink truncate">
              {title}
            </h1>
          )}
          {subtitle && (
            <p id={subtitleId} className="text-xs text-muted mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-muted hover:text-ink p-1.5 rounded-lg hover:bg-subtle transition-colors cursor-pointer shrink-0"
          aria-label="Close drawer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain p-6 space-y-5 custom-scrollbar">
        {isOpen ? children : null}
      </div>

      {footer && (
        <div className="flex items-center justify-between gap-2 px-6 py-3.5 border-t border-divider bg-canvas/60 shrink-0">
          {footer}
        </div>
      )}
    </dialog>
  );
}

export default Drawer;
