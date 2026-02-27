"use client";

import { Shift, SHIFTS, autoDetectShift } from "@/lib/shifts";

interface ShiftSelectorProps {
    selected: string;
    onSelect: (shiftId: string) => void;
}

export default function ShiftSelector({
    selected,
    onSelect,
}: ShiftSelectorProps) {
    const handleAutoDetect = () => {
        const detected = autoDetectShift();
        onSelect(detected.id);
    };

    return (
        <div className="shift-selector">
            <div className="shift-pills">
                {SHIFTS.map((shift: Shift) => (
                    <button
                        key={shift.id}
                        onClick={() => onSelect(shift.id)}
                        className={`shift-pill ${selected === shift.id ? "active" : ""}`}
                        type="button"
                    >
                        <span className="shift-pill-label">{shift.label}</span>
                        <span className="shift-pill-time">
                            {String(shift.startHour).padStart(2, "0")}:00 –{" "}
                            {String(shift.endHour).padStart(2, "0")}:00
                        </span>
                    </button>
                ))}
            </div>
            <button
                onClick={handleAutoDetect}
                className="btn btn-auto"
                type="button"
            >
                Auto Detect จากเวลาปัจจุบัน
            </button>
        </div>
    );
}
