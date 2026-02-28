"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

interface ToastProps {
    message: string;
    type: "success" | "error";
    onClose: () => void;
}

export default function Toast({ message, type, onClose }: ToastProps) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setVisible(true));

        const timer = setTimeout(() => {
            setVisible(false);
            setTimeout(onClose, 300);
        }, 4000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`toast ${type} ${visible ? "toast-show" : "toast-hide"}`}>
            <span className="toast-icon">
                {type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            </span>
            <span className="toast-message">{message}</span>
            <button onClick={onClose} className="toast-close" type="button" aria-label="Close">
                <X size={16} />
            </button>
        </div>
    );
}
