"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
    Clock, Camera, MapPin, ClipboardList, LogOut,
    Fingerprint, CalendarDays, CheckCircle2, Loader2
} from "lucide-react";
import CameraCapture from "@/components/CameraCapture";
import ShiftSelector from "@/components/ShiftSelector";
import GpsStatus from "@/components/GpsStatus";
import Toast from "@/components/Toast";
import { SHIFTS, autoDetectShift } from "@/lib/shifts";

interface TimeLog {
    id: string;
    employee_name: string;
    timestamp: string;
    shift_type: string;
    latitude: number;
    longitude: number;
    photo_url: string;
    status: "checked_in" | "checked_out";
}

interface ToastState {
    message: string;
    type: "success" | "error";
}

export default function UserDashboard() {
    const router = useRouter();
    const [logs, setLogs] = useState<TimeLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<ToastState | null>(null);
    const [userEmail, setUserEmail] = useState<string>("");

    // Check-in state
    const [selectedShift, setSelectedShift] = useState(autoDetectShift().id);
    const [gpsInRange, setGpsInRange] = useState(false);
    const [latitude, setLatitude] = useState(0);
    const [longitude, setLongitude] = useState(0);
    const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const [tab, setTab] = useState<"checkin" | "history">("checkin");

    // ---- Auth guard ----
    useEffect(() => {
        const session = localStorage.getItem("session");
        const email = localStorage.getItem("userEmail");
        if (!session) {
            router.replace("/auth/login");
            return;
        }
        setUserEmail(email ?? "");
        fetchMyLogs();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleGpsChange = useCallback(
        (inRange: boolean, lat: number, lng: number) => {
            setGpsInRange(inRange); setLatitude(lat); setLongitude(lng);
        }, []
    );

    const fetchMyLogs = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("session") ?? "";
            const res = await fetch("/api/logs", {
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (Array.isArray(data)) setLogs(data);
        } catch (err) {
            console.error("Fetch logs error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        if (!capturedPhoto) {
            setToast({ message: "กรุณาถ่ายรูปยืนยันตัวตน", type: "error" });
            return;
        }
        setSubmitting(true);
        const shiftLabel = SHIFTS.find((s) => s.id === selectedShift)?.label ?? selectedShift;
        const token = localStorage.getItem("session") ?? "";

        try {
            const res = await fetch("/api/check-in", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({ shiftType: shiftLabel, latitude, longitude, photoBase64: capturedPhoto }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "เกิดข้อผิดพลาด");

            setToast({ message: "ลงเวลาสำเร็จ!", type: "success" });
            setCapturedPhoto(null);
            fetchMyLogs();
            setTab("history");
        } catch (err: unknown) {
            setToast({ message: err instanceof Error ? err.message : "เกิดข้อผิดพลาด", type: "error" });
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("session");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userRole");
        router.push("/auth/login");
    };

    const canSubmit = capturedPhoto && gpsInRange && !submitting;

    const formatDate = (ts: string) =>
        new Date(ts).toLocaleDateString("th-TH", { year: "numeric", month: "short", day: "numeric" });
    const formatTime = (ts: string) =>
        new Date(ts).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });

    const todayLogs = logs.filter(
        (l) => new Date(l.timestamp).toDateString() === new Date().toDateString()
    );

    return (
        <main className="page-container">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            {/* Header */}
            <div className="admin-header">
                <div>
                    <h1 className="hero-title" style={{ justifyContent: "flex-start" }}>
                        <Fingerprint size={28} strokeWidth={1.8} className="hero-icon-svg" />
                        My Dashboard
                    </h1>
                    <p className="hero-subtitle" style={{ textAlign: "left" }}>
                        {userEmail && <span style={{ color: "var(--accent-light)" }}>{userEmail}</span>}
                    </p>
                </div>
                <button onClick={handleLogout} className="btn btn-back" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <LogOut size={14} /> ออกจากระบบ
                </button>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <CalendarDays size={24} strokeWidth={1.6} className="stat-icon-svg" />
                    <div>
                        <div className="stat-value">{todayLogs.length}</div>
                        <div className="stat-label">ลงเวลาวันนี้</div>
                    </div>
                </div>
                <div className="stat-card">
                    <ClipboardList size={24} strokeWidth={1.6} className="stat-icon-svg" />
                    <div>
                        <div className="stat-value">{logs.length}</div>
                        <div className="stat-label">ทั้งหมด</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tab-bar">
                <button id="tab-checkin" className={`tab-btn ${tab === "checkin" ? "tab-active" : ""}`} onClick={() => setTab("checkin")}>
                    <Camera size={15} style={{ display: "inline", marginRight: "0.35rem", verticalAlign: "middle" }} />
                    ลงเวลา
                </button>
                <button id="tab-history" className={`tab-btn ${tab === "history" ? "tab-active" : ""}`} onClick={() => setTab("history")}>
                    <ClipboardList size={15} style={{ display: "inline", marginRight: "0.35rem", verticalAlign: "middle" }} />
                    ประวัติของฉัน
                </button>
            </div>

            {/* Tab: Check-in */}
            {tab === "checkin" && (
                <div className="main-grid">
                    <div className="col">
                        <div className="card">
                            <label className="card-label">
                                <Clock size={15} />
                                เลือกกะ / ช่วงเวลา
                            </label>
                            <ShiftSelector selected={selectedShift} onSelect={setSelectedShift} />
                        </div>
                        <GpsStatus onStatusChange={handleGpsChange} />
                    </div>

                    <div className="col">
                        <div className="card">
                            <label className="card-label">
                                <Camera size={15} />
                                ถ่ายรูปยืนยันตัวตน
                            </label>
                            <CameraCapture disabled={!gpsInRange} onCapture={(src) => setCapturedPhoto(src)} />
                        </div>

                        <button
                            id="checkin-submit"
                            onClick={handleCheckIn}
                            disabled={!canSubmit}
                            className={`btn btn-checkin ${canSubmit ? "" : "btn-disabled"}`}
                            type="button"
                        >
                            {submitting
                                ? <><Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> กำลังบันทึก...</>
                                : <><CheckCircle2 size={18} /> ตอกบัตร</>}
                        </button>
                    </div>
                </div>
            )}

            {/* Tab: History */}
            {tab === "history" && (
                <>
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner" />
                            <p>กำลังโหลดข้อมูล...</p>
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="empty-state">
                            <ClipboardList size={48} strokeWidth={1} style={{ opacity: 0.3 }} />
                            <p>ยังไม่มีประวัติการลงเวลา</p>
                        </div>
                    ) : (
                        <div className="user-history-list">
                            {logs.map((log) => (
                                <div key={log.id} className="user-log-card">
                                    <img src={log.photo_url} alt={log.employee_name} className="user-log-photo" />
                                    <div className="user-log-info">
                                        <div className="user-log-row">
                                            <span className="shift-badge">{log.shift_type}</span>
                                        </div>
                                        <div className="user-log-datetime">
                                            <CalendarDays size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} />
                                            {formatDate(log.timestamp)}
                                            &nbsp;&nbsp;
                                            <Clock size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} />
                                            {formatTime(log.timestamp)}
                                        </div>
                                        <div className="user-log-gps">
                                            <MapPin size={11} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} />
                                            {log.latitude.toFixed(4)}, {log.longitude.toFixed(4)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </main>
    );
}
