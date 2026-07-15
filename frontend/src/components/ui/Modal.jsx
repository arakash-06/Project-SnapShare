import { createPortal } from "react-dom";

function Modal({ children, onClose, maxWidth = "max-w-lg" }) {
  return createPortal(
    <div className="fixed inset-0 z-[200] flex justify-center items-center p-4 animate-backdrop-enter">
      <div
        className="absolute inset-0 bg-primary-900/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative bg-white rounded-2xl shadow-xl border border-brand-200/50 w-full overflow-hidden animate-modal-enter premium-shadow ${maxWidth}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

function ModalBody({ children, className = "" }) {
  return <div className={`p-6 md:p-8 space-y-6 ${className}`}>{children}</div>;
}

Modal.Body = ModalBody;

export default Modal;
