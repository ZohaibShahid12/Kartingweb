"use client";

import { useEffect } from "react";
import { Check, Close } from "./Icons";

type ToastProps = { message: string; onClose: () => void; type?: "success" | "error" };

export default function Toast({ message, onClose, type = "success" }: ToastProps) {
  useEffect(() => {
    const timeout = window.setTimeout(onClose, 3600);
    return () => window.clearTimeout(timeout);
  }, [onClose]);

  return <div role="status" className={`toast ${type === "error" ? "toast-error" : ""}`}>
    <span className="toast-icon">{type === "success" ? <Check /> : <Close />}</span>
    <p>{message}</p>
    <button onClick={onClose} aria-label="Dismiss notification"><Close className="h-4 w-4" /></button>
  </div>;
}
