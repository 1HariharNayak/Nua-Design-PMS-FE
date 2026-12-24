import { AlertTriangle, AlertCircle, HelpCircle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
  confirmVariant: confirmVariantOverride,
  isLoading = false,
}) {
  let Icon = AlertTriangle;
  let iconClasses = 'bg-warning-soft text-warning-text border-warning-border';
  let confirmVariant = 'primary';

  if (type === 'danger') {
    Icon = AlertCircle;
    iconClasses = 'bg-danger-soft text-danger-text border-danger-border';
    confirmVariant = 'danger';
  } else if (type === 'info') {
    Icon = HelpCircle;
    iconClasses = 'bg-info-soft text-info-text border-info-border';
    confirmVariant = 'dark';
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      closeOnBackdrop={!isLoading}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
            autoFocus
          >
            {cancelText}
          </Button>
          <Button
            variant={confirmVariantOverride || confirmVariant}
            size="sm"
            isLoading={isLoading}
            loadingText="Processing..."
            onClick={async () => {
              if (onConfirm) {
                await onConfirm();
              }
              onClose();
            }}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="flex gap-3.5 items-start">
        <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${iconClasses}`}>
          <Icon className="w-4.5 h-4.5" aria-hidden="true" />
        </div>
        <div className="flex-1">
          <p className="text-xs sm:text-[13px] text-ink leading-relaxed">{message}</p>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
