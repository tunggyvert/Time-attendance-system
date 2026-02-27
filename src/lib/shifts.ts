export interface Shift {
    id: string;
    label: string;
    startHour: number;
    endHour: number;
}

export const SHIFTS: Shift[] = [
    { id: "morning", label: "เช้า", startHour: 6, endHour: 10 },
    { id: "midday", label: "กลางวัน", startHour: 10, endHour: 13 },
    { id: "afternoon", label: "บ่าย", startHour: 13, endHour: 16 },
    { id: "evening", label: "เย็น", startHour: 16, endHour: 20 },
];

export function autoDetectShift(): Shift {
    const hour = new Date().getHours();
    const match = SHIFTS.find((s) => hour >= s.startHour && hour < s.endHour);
    return match ?? SHIFTS[0];
}
