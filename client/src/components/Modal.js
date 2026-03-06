import React, { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ show, onClose, children }) {
  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    if (show) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button
          onClick={onClose}
          className="btn-icon"
          style={{ position: "absolute", top: "16px", right: "16px", zIndex: 10 }}
        >
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}
