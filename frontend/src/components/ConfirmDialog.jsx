import { useEffect, useId, useRef } from 'react';
import { FiAlertTriangle } from 'react-icons/fi';

const ConfirmDialog = ({
  open,
  title = 'Delete Task?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.returnValue = '';
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onCancel?.();
  };

  return (
    <dialog
      ref={dialogRef}
      className="stm-dialog"
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      <div className="p-4">
        <div className="d-flex align-items-start gap-3 mb-3">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: '42px', height: '42px', backgroundColor: '#fee2e2', color: '#dc2626' }}
          >
            <FiAlertTriangle size={20} />
          </div>
          <div>
            <h1 id={titleId} className="h5 fw-bold mb-1">
              {title}
            </h1>
            <p className="text-muted small mb-0">{message}</p>
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            type="button"
            className="btn btn-light border px-3"
            autoFocus
            disabled={loading}
            onClick={handleClose}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="btn btn-danger px-3"
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
