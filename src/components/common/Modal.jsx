import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-2xl',
  footer,
  showClose = true,
  closeOnBackdrop = true,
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
      if (isOpen) {
        onClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
    };
  }, [isOpen, onClose]);

  const isOutsideDialog = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  const handlePointerDown = (e) => {
    if (!closeOnBackdrop || 'closedBy' in HTMLDialogElement.prototype) return;
    const dialog = dialogRef.current;
    if (dialog) {
      pressedOutsideRef.current = isOutsideDialog(e, dialog);
    }
  };

  const handlePointerUp = (e) => {
    if (!closeOnBackdrop || 'closedBy' in HTMLDialogElement.prototype) return;
    const dialog = dialogRef.current;
    if (dialog && pressedOutsideRef.current && isOutsideDialog(e, dialog)) {
      onClose();
    }
    pressedOutsideRef.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      closedby={closeOnBackdrop ? 'any' : 'closerequest'}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={subtitle ? subtitleId : undefined}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidth} rounded-xl bg-card text-ink border border-hairline shadow-xl p-0 backdrop:bg-[var(--color-backdrop)] open:flex open:flex-col max-h-[88dvh] overflow-hidden`}
    >
      <div className="flex items-start justify-between px-6 py-4 border-b border-divider bg-canvas/60 shrink-0">
        <div className="min-w-0 pr-4">
          {title && (
            <h1 id={titleId} className="text-base font-bold text-ink tracking-tight">
              {title}
            </h1>
          )}
          {subtitle && (
            <p id={subtitleId} className="text-xs text-muted mt-0.5 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {showClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-ink p-1.5 rounded-lg hover:bg-subtle transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="px-6 py-5 min-h-0 overflow-y-auto overscroll-y-contain custom-scrollbar text-ink flex-1">
        {isOpen ? children : null}
      </div>

      {footer && (
        <div className="flex items-center justify-end gap-2.5 px-6 py-3.5 border-t border-divider bg-canvas/60 shrink-0">
          {footer}
        </div>
      )}
    </dialog>
  );
}

export default Modal;
