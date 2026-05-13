import Modal from "./Modal";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const ConfirmModal = ({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  loading = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) => {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onClose}>
      <p>{message}</p>
      <div className="modal-actions">
        <button className="btn btn-secondary" type="button" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button className="btn" type="button" onClick={onConfirm} disabled={loading}>
          {loading ? "Processing..." : confirmText}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
